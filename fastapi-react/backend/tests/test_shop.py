from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Email, Order, Product

PAID_CARD = {
    "card_number": "4242 4242 4242 4242",
    "card_expiry": "12/34",
    "card_cvc": "123",
}
DECLINED_CARD = {**PAID_CARD, "card_number": "4000 0000 0000 0002"}
CUSTOMER = {
    "email": "linus@example.com",
    "name": "Linus Torvalds",
    "address_line": "1 Kernel Street",
    "city": "Helsinki",
    "postal_code": "00100",
    "country": "Finland",
}


def stock(db: Session, slug: str) -> int:
    return db.scalar(select(Product.stock).where(Product.slug == slug))


def order_count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(Order))


def add(client: TestClient, slug: str, quantity: int) -> dict:
    response = client.post(
        "/api/cart/items", json={"product": slug, "quantity": quantity}
    )
    assert response.status_code == 200
    return response.json()


def test_cart_totals_with_a_percent_discount(client: TestClient):
    add(client, "ethiopia-yirgacheffe", 2)
    add(client, "pour-over-dripper", 1)

    cart = client.put("/api/cart/discount", json={"code": "welcome10"}).json()

    assert cart["discount_code"] == "WELCOME10"
    assert (cart["subtotal"], cart["discount"], cart["shipping"], cart["total"]) == (
        5400,
        540,
        490,
        5350,
    )


def test_paying_creates_a_paid_order(client: TestClient, db: Session):
    add(client, "ethiopia-yirgacheffe", 2)

    response = client.post("/api/checkout", json={**CUSTOMER, **PAID_CARD})

    assert response.status_code == 201
    order = response.json()
    assert (order["number"], order["status"], order["total"]) == (
        "BL-1004",
        "paid",
        3790,
    )
    assert stock(db, "ethiopia-yirgacheffe") == 38
    assert client.get("/api/cart").json()["lines"] == []
    assert client.get("/api/orders/BL-1004").json()["status"] == "paid"
    email = db.scalar(select(Email).where(Email.subject == "Order BL-1004 confirmed"))
    assert email is not None
    assert email.to == "linus@example.com"
    assert "2 × Ethiopia Yirgacheffe  €33.00" in email.body
    assert "Total €37.90" in email.body


def test_a_declined_card_creates_no_order(client: TestClient, db: Session):
    add(client, "ethiopia-yirgacheffe", 2)

    response = client.post("/api/checkout", json={**CUSTOMER, **DECLINED_CARD})

    assert response.status_code == 402
    assert response.json()["detail"] == "Your card was declined."
    assert order_count(db) == 3
    assert stock(db, "ethiopia-yirgacheffe") == 40
    assert client.get("/api/cart").json()["item_count"] == 2


def test_adding_more_than_the_stock_caps_the_quantity(client: TestClient):
    add(client, "brazil-cerrado", 2)

    cart = add(client, "brazil-cerrado", 2)

    assert cart["lines"][0]["quantity"] == 3
    assert cart["notices"] == ["Only 3 Brazil Cerrado left: your cart now holds 3."]


def test_discount_codes_are_refused_under_their_minimum_or_when_inactive(
    client: TestClient,
):
    add(client, "paper-filters", 5)

    under_minimum = client.put("/api/cart/discount", json={"code": "SAVE5"})
    inactive = client.put("/api/cart/discount", json={"code": "SPRING"})

    assert under_minimum.status_code == 400
    assert under_minimum.json()["detail"] == "SAVE5 needs a subtotal of €40.00 or more."
    assert inactive.status_code == 400
    assert inactive.json()["detail"] == "SPRING is no longer active."
    assert client.get("/api/cart").json()["discount_code"] is None


def test_cancelling_a_paid_order_puts_its_stock_back(admin: TestClient, db: Session):
    cancelled = admin.post(
        "/api/admin/orders/BL-1003/status", json={"status": "cancelled"}
    )
    shipped = admin.post(
        "/api/admin/orders/BL-1002/status", json={"status": "cancelled"}
    )

    assert cancelled.json()["status"] == "cancelled"
    assert (stock(db, "sencha-uji"), stock(db, "stoneware-mug")) == (26, 26)
    assert shipped.status_code == 409
    assert admin.get("/api/admin/orders/BL-1002").json()["status"] == "shipped"


def test_the_admin_requires_the_password(client: TestClient):
    assert client.get("/api/admin/dashboard").status_code == 401
    assert (
        client.get("/api/admin/dashboard", auth=("admin", "wrong")).status_code == 401
    )
    assert (
        client.get("/api/admin/dashboard", auth=("admin", "admin")).status_code == 200
    )
