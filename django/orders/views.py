from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render

from cart.cart import Cart
from payments.gateway import PaymentFailed

from .checkout import OutOfStock, place_order
from .forms import CheckoutForm
from .models import Order

PLACED_ORDERS_KEY = 'placed_orders'


def checkout(request):
    cart = Cart(request.session)
    lines = cart.lines()
    if not lines:
        return redirect('cart:detail')

    form = CheckoutForm(request.POST or None)
    if form.is_valid():
        try:
            order = place_order(cart, form.customer(), form.card())
        except PaymentFailed as error:
            form.add_error('card_number', str(error))
        except OutOfStock as error:
            form.add_error(None, str(error))
        else:
            request.session[PLACED_ORDERS_KEY] = [*request.session.get(PLACED_ORDERS_KEY, []), order.number]
            return redirect(order)

    return render(request, 'orders/checkout.html', {'form': form, 'lines': lines, 'totals': cart.totals(lines)})


def detail(request, number):
    if number not in request.session.get(PLACED_ORDERS_KEY, []):
        raise Http404
    order = get_object_or_404(Order, number=number)
    return render(request, 'orders/detail.html', {'order': order})
