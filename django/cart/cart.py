from dataclasses import dataclass

from catalog.models import Product
from discounts.models import DiscountCode, DiscountRefused

SHIPPING = 490
FREE_SHIPPING_FROM = 5000


@dataclass
class CartLine:
    product: Product
    quantity: int

    @property
    def total(self):
        return self.product.price * self.quantity


@dataclass
class Totals:
    subtotal: int
    discount_code: DiscountCode | None
    discount: int
    shipping: int
    total: int


class Cart:
    SESSION_KEY = 'cart'

    def __init__(self, session):
        self.session = session
        self.data = session.get(self.SESSION_KEY, {'items': {}, 'discount_code': ''})

    @property
    def items(self):
        return self.data['items']

    def __len__(self):
        return sum(self.items.values())

    def lines(self):
        products = Product.objects.active().in_bulk(map(int, self.items))
        return [
            CartLine(products[int(product_id)], quantity)
            for product_id, quantity in self.items.items()
            if int(product_id) in products
        ]

    def add(self, product, quantity):
        return self.set(product, self.items.get(str(product.pk), 0) + quantity)

    def set(self, product, quantity):
        kept = min(quantity, product.stock)
        if kept > 0:
            self.items[str(product.pk)] = kept
        else:
            self.items.pop(str(product.pk), None)
        self.save()
        return kept < quantity

    def remove(self, product):
        self.set(product, 0)

    def apply_discount(self, code):
        discount_code = DiscountCode.find_for(code, self.totals().subtotal)
        self.data['discount_code'] = discount_code.code
        self.save()
        return discount_code

    def remove_discount(self):
        self.data['discount_code'] = ''
        self.save()

    def save(self):
        self.session[self.SESSION_KEY] = self.data

    def clear(self):
        self.session.pop(self.SESSION_KEY, None)

    def totals(self, lines=None):
        subtotal = sum(line.total for line in lines or self.lines())
        discount_code = self.valid_discount_code(subtotal)
        discount = discount_code.discount_on(subtotal) if discount_code else 0
        after_discount = subtotal - discount
        shipping = 0 if after_discount >= FREE_SHIPPING_FROM or not subtotal else SHIPPING
        return Totals(subtotal, discount_code, discount, shipping, after_discount + shipping)

    def valid_discount_code(self, subtotal):
        if not self.data['discount_code']:
            return None
        try:
            return DiscountCode.find_for(self.data['discount_code'], subtotal)
        except DiscountRefused:
            return None
