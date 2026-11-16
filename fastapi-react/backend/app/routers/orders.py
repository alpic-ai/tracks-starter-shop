from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from app import orders
from app.deps import CurrentCart, DbSession
from app.models import Order
from app.payments import PaymentRefused
from app.schemas import CheckoutIn, OrderOut

router = APIRouter(prefix="/api", tags=["orders"])


@router.post("/checkout", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def checkout(checkout: CheckoutIn, request: Request, cart: CurrentCart, db: DbSession):
    try:
        order = orders.place_order(db, cart, checkout)
    except PaymentRefused as refused:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED, detail=str(refused)
        )
    except orders.CheckoutRefused as refused:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(refused))
    request.session["orders"] = [*request.session.get("orders", []), order.number]
    return order


@router.get("/orders/{number}", response_model=OrderOut)
def get_order(number: str, request: Request, db: DbSession):
    order = db.scalar(select(Order).where(Order.number == number))
    if order is None or number not in request.session.get("orders", []):
        raise HTTPException(status_code=404, detail="Order not found.")
    return order
