from datetime import timedelta

from django.contrib import messages
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.views.decorators.http import require_POST

from catalog.models import Product
from discounts.models import DiscountCode
from orders.models import InvalidTransition, Order
from outbox.models import Email

from .forms import DiscountCodeForm, ProductForm

LOW_STOCK = 5


def index(request):
    today = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
    sales = Order.objects.exclude(status=Order.Status.CANCELLED)
    return render(request, 'dashboard/index.html', {
        'today': sales.filter(created_at__gte=today).aggregate(orders=Count('id'), revenue=Sum('total', default=0)),
        'last_30_days_revenue': sales.filter(created_at__gte=today - timedelta(days=29)).aggregate(
            revenue=Sum('total', default=0)
        )['revenue'],
        'latest_orders': Order.objects.all()[:5],
        'low_stock': Product.objects.filter(stock__lte=LOW_STOCK).order_by('stock', 'name'),
    })


def products(request):
    return render(request, 'dashboard/products.html', {'products': Product.objects.select_related('category')})


def product_form(request, pk=None):
    product = get_object_or_404(Product, pk=pk) if pk else None
    form = ProductForm(request.POST or None, instance=product)
    if form.is_valid():
        product = form.save()
        messages.success(request, f'{product.name} saved.')
        return redirect('dashboard:products')
    return render(request, 'dashboard/form.html', {
        'form': form,
        'title': product.name if product else 'New product',
        'back_url': reverse('dashboard:products'),
    })


def orders(request):
    status = request.GET.get('status', '')
    orders = Order.objects.all()
    if status in Order.Status.values:
        orders = orders.filter(status=status)
    return render(request, 'dashboard/orders.html', {'orders': orders, 'status': status, 'statuses': Order.Status.choices})


def order(request, number):
    order = get_object_or_404(Order.objects.prefetch_related('lines'), number=number)
    return render(request, 'dashboard/order.html', {'order': order})


@require_POST
def order_status(request, number):
    order = get_object_or_404(Order, number=number)
    try:
        order.move_to(request.POST.get('status'))
    except InvalidTransition as error:
        messages.error(request, str(error))
    else:
        messages.success(request, f'Order {order.number} is now {order.get_status_display().lower()}.')
    return redirect('dashboard:order', number=order.number)


def discounts(request):
    return render(request, 'dashboard/discounts.html', {'discount_codes': DiscountCode.objects.all()})


def discount_form(request, pk=None):
    discount_code = get_object_or_404(DiscountCode, pk=pk) if pk else None
    form = DiscountCodeForm(request.POST or None, instance=discount_code)
    if form.is_valid():
        discount_code = form.save()
        messages.success(request, f'{discount_code.code} saved.')
        return redirect('dashboard:discounts')
    return render(request, 'dashboard/form.html', {
        'form': form,
        'title': discount_code.code if discount_code else 'New discount code',
        'back_url': reverse('dashboard:discounts'),
    })


@require_POST
def discount_toggle(request, pk):
    discount_code = get_object_or_404(DiscountCode, pk=pk)
    discount_code.active = not discount_code.active
    discount_code.save(update_fields=['active'])
    messages.success(request, f'{discount_code.code} {"activated" if discount_code.active else "deactivated"}.')
    return redirect('dashboard:discounts')


def outbox(request):
    return render(request, 'dashboard/outbox.html', {'emails': Email.objects.all()})


def email(request, pk):
    return render(request, 'dashboard/email.html', {'email': get_object_or_404(Email, pk=pk)})
