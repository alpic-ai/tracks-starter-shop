import json
from datetime import datetime
from pathlib import Path

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.config import settings
from app.database import SessionLocal
from app.models import Category, DiscountCode, Email, Order, OrderLine, Product


def load_seed(db: Session, path: Path = settings.seed_file) -> None:
    data = json.loads(path.read_text())
    for model in (Email, OrderLine, Order, DiscountCode, Product, Category):
        db.execute(delete(model))

    categories = {
        row["slug"]: Category(slug=row["slug"], name=row["name"])
        for row in data["categories"]
    }
    products = {
        row["slug"]: Product(
            slug=row["slug"],
            name=row["name"],
            description=row["description"],
            emoji=row["emoji"],
            price=row["price"],
            stock=row["stock"],
            active=row["active"],
            category=categories[row["category"]],
        )
        for row in data["products"]
    }
    discount_codes = [
        DiscountCode(
            code=row["code"],
            percent_off=row["percentOff"],
            amount_off=row["amountOff"],
            minimum_subtotal=row["minimumSubtotal"],
            active=row["active"],
        )
        for row in data["discountCodes"]
    ]
    orders = [
        Order(
            number=row["number"],
            email=row["email"],
            name=row["name"],
            address_line=row["address"]["line"],
            city=row["address"]["city"],
            postal_code=row["address"]["postalCode"],
            country=row["address"]["country"],
            discount_code=row["discountCode"],
            subtotal=row["subtotal"],
            discount=row["discount"],
            shipping=row["shipping"],
            total=row["total"],
            status=row["status"],
            created_at=datetime.fromisoformat(row["createdAt"]),
            lines=[
                OrderLine(
                    product=products[line["product"]],
                    product_name=line["name"],
                    unit_price=line["unitPrice"],
                    quantity=line["quantity"],
                )
                for line in row["lines"]
            ],
        )
        for row in data["orders"]
    ]
    emails = [
        Email(
            to=row["to"],
            subject=row["subject"],
            body=row["body"],
            created_at=datetime.fromisoformat(row["createdAt"]),
        )
        for row in data["emails"]
    ]
    db.add_all(
        [*categories.values(), *products.values(), *discount_codes, *orders, *emails]
    )
    db.commit()


def main() -> None:
    with SessionLocal() as db:
        load_seed(db)
    print(f"Seeded the database from {settings.seed_file}")


if __name__ == "__main__":
    main()
