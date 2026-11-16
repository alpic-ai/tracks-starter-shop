from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import DiscountCode

SHIPPING = 490
FREE_SHIPPING_FROM = 5000


class DiscountRefused(Exception):
    pass


def format_euros(cents: int) -> str:
    return f"€{cents // 100}.{cents % 100:02d}"


def shipping_for(discounted_subtotal: int) -> int:
    return 0 if discounted_subtotal >= FREE_SHIPPING_FROM else SHIPPING


def valid_discount(db: Session, code: str, subtotal: int) -> DiscountCode:
    code = code.strip().upper()
    discount = db.scalar(select(DiscountCode).where(DiscountCode.code == code))
    if discount is None:
        raise DiscountRefused(f"{code} is not a valid discount code.")
    if not discount.active:
        raise DiscountRefused(f"{discount.code} is no longer active.")
    if subtotal < discount.minimum_subtotal:
        raise DiscountRefused(
            f"{discount.code} needs a subtotal of {format_euros(discount.minimum_subtotal)} or more."
        )
    return discount
