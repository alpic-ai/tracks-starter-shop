from django.db import transaction
from django.db.models import F

from catalog.models import Product
from payments import gateway

from .models import Order


class OutOfStock(Exception):
    pass


def place_order(cart, customer, card):
    lines = cart.lines()
    totals = cart.totals(lines)
    with transaction.atomic():
        for line in lines:
            taken = Product.objects.filter(pk=line.product.pk, stock__gte=line.quantity).update(
                stock=F('stock') - line.quantity
            )
            if not taken:
                raise OutOfStock(f'Not enough {line.product.name} left: please update your cart.')
        gateway.charge(totals.total, card)
        order = Order.objects.create(
            number=Order.next_number(),
            **customer,
            discount_code=totals.discount_code.code if totals.discount_code else '',
            subtotal=totals.subtotal,
            discount=totals.discount,
            shipping=totals.shipping,
            total=totals.total,
        )
        order.lines.bulk_create(
            order.lines.model(
                order=order,
                product=line.product,
                name=line.product.name,
                unit_price=line.product.price,
                quantity=line.quantity,
            )
            for line in lines
        )
        order.send_email('confirmed')
    cart.clear()
    return order
