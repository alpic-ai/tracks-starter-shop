from dataclasses import dataclass
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product
from app.pricing import DiscountRefused, shipping_for, valid_discount


@dataclass
class CartLine:
    product: Product
    quantity: int

    @property
    def total(self) -> int:
        return self.product.price * self.quantity


@dataclass
class CartSummary:
    lines: list[CartLine]
    discount_code: str | None
    subtotal: int
    discount: int
    notices: list[str]

    @property
    def item_count(self) -> int:
        return sum(line.quantity for line in self.lines)

    @property
    def shipping(self) -> int:
        return shipping_for(self.subtotal - self.discount) if self.lines else 0

    @property
    def total(self) -> int:
        return self.subtotal - self.discount + self.shipping


class Cart:
    def __init__(self, session: dict[str, Any], db: Session) -> None:
        self._session = session
        self._db = db

    def add(self, product: Product, quantity: int) -> str | None:
        return self.set_quantity(
            product, self._quantities().get(str(product.id), 0) + quantity
        )

    def set_quantity(self, product: Product, quantity: int) -> str | None:
        notice = None
        if quantity > product.stock:
            quantity = product.stock
            notice = _stock_notice(product)
        quantities = self._quantities()
        if quantity > 0:
            quantities[str(product.id)] = quantity
        else:
            quantities.pop(str(product.id), None)
        self._session["cart"] = quantities
        return notice

    def remove(self, product: Product) -> None:
        self.set_quantity(product, 0)

    def apply_discount(self, code: str) -> None:
        discount = valid_discount(self._db, code, self.summary().subtotal)
        self._session["discount_code"] = discount.code

    def remove_discount(self) -> None:
        self._session.pop("discount_code", None)

    def clear(self) -> None:
        self._session.pop("cart", None)
        self.remove_discount()

    def summary(self) -> CartSummary:
        stored = self._quantities()
        products = self._db.scalars(
            select(Product).where(
                Product.id.in_([int(key) for key in stored]), Product.active
            )
        )
        by_id = {str(product.id): product for product in products}
        lines: list[CartLine] = []
        notices: list[str] = []
        for product_id, quantity in stored.items():
            product = by_id.get(product_id)
            if product is None:
                continue
            if quantity > product.stock:
                notices.append(_stock_notice(product))
                quantity = product.stock
            if quantity > 0:
                lines.append(CartLine(product, quantity))
        quantities = {str(line.product.id): line.quantity for line in lines}
        if quantities != stored:
            self._session["cart"] = quantities

        subtotal = sum(line.total for line in lines)
        discount_code = self._session.get("discount_code")
        discount = 0
        if discount_code:
            try:
                discount = valid_discount(self._db, discount_code, subtotal).amount_for(
                    subtotal
                )
            except DiscountRefused as refused:
                notices.append(str(refused))
                self.remove_discount()
                discount_code = None
        return CartSummary(lines, discount_code, subtotal, discount, notices)

    def _quantities(self) -> dict[str, int]:
        return dict(self._session.get("cart", {}))


def _stock_notice(product: Product) -> str:
    if product.stock == 0:
        return f"{product.name} is out of stock."
    return f"Only {product.stock} {product.name} left: your cart now holds {product.stock}."
