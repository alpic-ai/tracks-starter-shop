from fastapi import APIRouter, HTTPException

from app.cart import Cart
from app.deps import CurrentCart, DbSession
from app.pricing import DiscountRefused
from app.routers.catalog import find_active_product
from app.schemas import CartItemIn, CartOut, DiscountCodeIn, QuantityIn

router = APIRouter(prefix="/api/cart", tags=["cart"])


def cart_out(cart: Cart, notice: str | None = None) -> CartOut:
    summary = cart.summary()
    if notice:
        summary.notices.append(notice)
    return CartOut.model_validate(summary)


@router.get("", response_model=CartOut)
def get_cart(cart: CurrentCart):
    return cart_out(cart)


@router.post("/items", response_model=CartOut)
def add_item(item: CartItemIn, cart: CurrentCart, db: DbSession):
    return cart_out(
        cart, cart.add(find_active_product(db, item.product), item.quantity)
    )


@router.put("/items/{slug}", response_model=CartOut)
def update_item(slug: str, item: QuantityIn, cart: CurrentCart, db: DbSession):
    return cart_out(
        cart, cart.set_quantity(find_active_product(db, slug), item.quantity)
    )


@router.delete("/items/{slug}", response_model=CartOut)
def remove_item(slug: str, cart: CurrentCart, db: DbSession):
    cart.remove(find_active_product(db, slug))
    return cart_out(cart)


@router.put("/discount", response_model=CartOut)
def apply_discount(discount: DiscountCodeIn, cart: CurrentCart):
    try:
        cart.apply_discount(discount.code)
    except DiscountRefused as refused:
        raise HTTPException(status_code=400, detail=str(refused))
    return cart_out(cart)


@router.delete("/discount", response_model=CartOut)
def remove_discount(cart: CurrentCart):
    cart.remove_discount()
    return cart_out(cart)
