from django import forms
from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from catalog.models import Product
from discounts.models import DiscountRefused

from .cart import Cart


class QuantityForm(forms.Form):
    quantity = forms.IntegerField(min_value=0, max_value=99)


def detail(request):
    cart = Cart(request.session)
    lines = cart.lines()
    return render(request, 'cart/detail.html', {'lines': lines, 'totals': cart.totals(lines)})


@require_POST
def add(request, product_id):
    product = get_object_or_404(Product.objects.active(), pk=product_id)
    form = QuantityForm(request.POST)
    if form.is_valid():
        capped = Cart(request.session).add(product, form.cleaned_data['quantity'])
        report_cap(request, product, capped)
    return redirect('cart:detail')


@require_POST
def update(request, product_id):
    product = get_object_or_404(Product, pk=product_id)
    form = QuantityForm(request.POST)
    if form.is_valid():
        capped = Cart(request.session).set(product, form.cleaned_data['quantity'])
        report_cap(request, product, capped)
    return redirect('cart:detail')


@require_POST
def remove(request, product_id):
    Cart(request.session).remove(get_object_or_404(Product, pk=product_id))
    return redirect('cart:detail')


@require_POST
def apply_discount(request):
    code = request.POST.get('code', '')
    try:
        discount_code = Cart(request.session).apply_discount(code)
    except DiscountRefused as error:
        messages.error(request, str(error))
    else:
        messages.success(request, f'{discount_code.code} applied: {discount_code.summary}.')
    return redirect('cart:detail')


@require_POST
def remove_discount(request):
    Cart(request.session).remove_discount()
    return redirect('cart:detail')


def report_cap(request, product, capped):
    if capped:
        messages.warning(request, f'Only {product.stock} {product.name} left in stock: your cart holds them all.')
