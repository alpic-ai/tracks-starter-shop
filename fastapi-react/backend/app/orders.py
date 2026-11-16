from sqlalchemy import Integer, cast, func, select, update
from sqlalchemy.orm import Session

from app import emails, payments
from app.cart import Cart
from app.models import Order, OrderLine, OrderStatus, Product
from app.schemas import CheckoutIn

ORDER_PREFIX = "BL-"
FIRST_ORDER_NUMBER = 1001


class CheckoutRefused(Exception):
    pass


class StatusChangeRefused(Exception):
    pass


def place_order(db: Session, cart: Cart, checkout: CheckoutIn) -> Order:
    summary = cart.summary()
    if not summary.lines:
        raise CheckoutRefused("Your cart is empty.")
    if summary.notices:
        raise CheckoutRefused(" ".join(summary.notices))
    try:
        for line in summary.lines:
            taken = db.scalar(
                update(Product)
                .where(Product.id == line.product.id, Product.stock >= line.quantity)
                .values(stock=Product.stock - line.quantity)
                .returning(Product.id)
            )
            if taken is None:
                raise CheckoutRefused(
                    f"Only {line.product.stock} {line.product.name} left."
                )
        payments.charge(
            checkout.card_number, checkout.card_expiry, checkout.card_cvc, summary.total
        )
        order = Order(
            number=_next_order_number(db),
            email=checkout.email,
            name=checkout.name,
            address_line=checkout.address_line,
            city=checkout.city,
            postal_code=checkout.postal_code,
            country=checkout.country,
            discount_code=summary.discount_code,
            subtotal=summary.subtotal,
            discount=summary.discount,
            shipping=summary.shipping,
            total=summary.total,
            status=OrderStatus.PAID,
            lines=[
                OrderLine(
                    product=line.product,
                    product_name=line.product.name,
                    unit_price=line.product.price,
                    quantity=line.quantity,
                )
                for line in summary.lines
            ],
        )
        db.add(order)
        db.add(emails.order_confirmed(order))
        db.commit()
    except Exception:
        db.rollback()
        raise
    cart.clear()
    return order


def change_status(db: Session, order: Order, status: OrderStatus) -> None:
    if status not in order.next_statuses:
        raise StatusChangeRefused(f"A {order.status} order cannot be marked {status}.")
    if status == OrderStatus.CANCELLED:
        for line in order.lines:
            db.execute(
                update(Product)
                .where(Product.id == line.product_id)
                .values(stock=Product.stock + line.quantity)
            )
    if status == OrderStatus.SHIPPED:
        db.add(emails.order_shipped(order))
    order.status = status
    db.commit()


def _next_order_number(db: Session) -> str:
    highest = db.scalar(
        select(
            func.max(cast(func.substr(Order.number, len(ORDER_PREFIX) + 1), Integer))
        )
    )
    return f"{ORDER_PREFIX}{highest + 1 if highest else FIRST_ORDER_NUMBER}"
