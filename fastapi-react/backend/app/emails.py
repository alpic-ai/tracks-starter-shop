from app.models import Email, Order
from app.pricing import format_euros

SIGNATURE = "Bean & Leaf"


def order_confirmed(order: Order) -> Email:
    lines = "\n".join(
        f"{line.quantity} × {line.product_name}  {format_euros(line.total)}"
        for line in order.lines
    )
    totals = [f"Subtotal {format_euros(order.subtotal)}"]
    if order.discount_code:
        totals.append(
            f"Discount ({order.discount_code}) −{format_euros(order.discount)}"
        )
    totals += [
        f"Shipping {format_euros(order.shipping)}",
        f"Total {format_euros(order.total)}",
    ]
    body = "\n\n".join(
        [
            f"Hi {_first_name(order)},",
            f"Thanks for your order {order.number}.",
            lines,
            "\n".join(totals),
            SIGNATURE,
        ]
    )
    return Email(to=order.email, subject=f"Order {order.number} confirmed", body=body)


def order_shipped(order: Order) -> Email:
    body = f"Hi {_first_name(order)},\n\nYour order {order.number} is on its way.\n\n{SIGNATURE}"
    return Email(to=order.email, subject=f"Order {order.number} shipped", body=body)


def _first_name(order: Order) -> str:
    return order.name.split()[0]
