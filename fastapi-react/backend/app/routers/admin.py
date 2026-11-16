from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app import orders
from app.database import Base
from app.deps import DbSession, require_admin
from app.models import Category, DiscountCode, Email, Order, OrderStatus, Product
from app.schemas import (
    AdminOrderOut,
    AdminProductOut,
    DashboardOut,
    DiscountIn,
    DiscountOut,
    EmailOut,
    OrderSummaryOut,
    ProductIn,
    StatusChangeIn,
)

LOW_STOCK = 5

router = APIRouter(
    prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)]
)


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(db: DbSession):
    now = datetime.now(UTC)
    start_of_today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    counted = Order.status != OrderStatus.CANCELLED
    revenue = select(func.coalesce(func.sum(Order.total), 0)).where(counted)
    return DashboardOut(
        today_orders=db.scalar(
            select(func.count())
            .select_from(Order)
            .where(counted, Order.created_at >= start_of_today)
        ),
        today_revenue=db.scalar(revenue.where(Order.created_at >= start_of_today)),
        last_30_days_revenue=db.scalar(
            revenue.where(Order.created_at >= now - timedelta(days=30))
        ),
        latest_orders=db.scalars(
            select(Order).order_by(Order.created_at.desc()).limit(5)
        ).all(),
        low_stock=db.scalars(
            select(Product)
            .where(Product.active, Product.stock <= LOW_STOCK)
            .order_by(Product.stock)
        ).all(),
    )


@router.get("/products", response_model=list[AdminProductOut])
def list_products(db: DbSession):
    return db.scalars(select(Product).order_by(Product.id)).all()


@router.post(
    "/products", response_model=AdminProductOut, status_code=status.HTTP_201_CREATED
)
def create_product(data: ProductIn, db: DbSession):
    product = Product()
    _save_product(db, product, data)
    return product


@router.get("/products/{product_id}", response_model=AdminProductOut)
def get_product(product_id: int, db: DbSession):
    return _get_or_404(db, Product, product_id)


@router.put("/products/{product_id}", response_model=AdminProductOut)
def update_product(product_id: int, data: ProductIn, db: DbSession):
    product = _get_or_404(db, Product, product_id)
    _save_product(db, product, data)
    return product


@router.get("/orders", response_model=list[OrderSummaryOut])
def list_orders(db: DbSession, status: OrderStatus | None = None):
    query = select(Order).order_by(Order.created_at.desc())
    if status:
        query = query.where(Order.status == status)
    return db.scalars(query).all()


@router.get("/orders/{number}", response_model=AdminOrderOut)
def get_order(number: str, db: DbSession):
    return _get_order_or_404(db, number)


@router.post("/orders/{number}/status", response_model=AdminOrderOut)
def change_order_status(number: str, change: StatusChangeIn, db: DbSession):
    order = _get_order_or_404(db, number)
    try:
        orders.change_status(db, order, change.status)
    except orders.StatusChangeRefused as refused:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(refused))
    return order


@router.get("/discounts", response_model=list[DiscountOut])
def list_discounts(db: DbSession):
    return db.scalars(select(DiscountCode).order_by(DiscountCode.code)).all()


@router.post(
    "/discounts", response_model=DiscountOut, status_code=status.HTTP_201_CREATED
)
def create_discount(data: DiscountIn, db: DbSession):
    discount = DiscountCode()
    _save_discount(db, discount, data)
    return discount


@router.get("/discounts/{discount_id}", response_model=DiscountOut)
def get_discount(discount_id: int, db: DbSession):
    return _get_or_404(db, DiscountCode, discount_id)


@router.put("/discounts/{discount_id}", response_model=DiscountOut)
def update_discount(discount_id: int, data: DiscountIn, db: DbSession):
    discount = _get_or_404(db, DiscountCode, discount_id)
    _save_discount(db, discount, data)
    return discount


@router.get("/emails", response_model=list[EmailOut])
def list_emails(db: DbSession):
    return db.scalars(
        select(Email).order_by(Email.created_at.desc(), Email.id.desc())
    ).all()


def _get_or_404[Model: Base](db: Session, model: type[Model], id: int) -> Model:
    instance = db.get(model, id)
    if instance is None:
        raise HTTPException(status_code=404, detail="Not found.")
    return instance


def _get_order_or_404(db: Session, number: str) -> Order:
    order = db.scalar(select(Order).where(Order.number == number))
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found.")
    return order


def _save_product(db: Session, product: Product, data: ProductIn) -> None:
    category = db.scalar(select(Category).where(Category.slug == data.category))
    if category is None:
        raise HTTPException(status_code=422, detail="Choose a category.")
    taken = db.scalar(
        select(Product.id).where(Product.slug == data.slug, Product.id != product.id)
    )
    if taken is not None:
        raise HTTPException(
            status_code=409,
            detail=f"Another product already uses the slug {data.slug}.",
        )
    for field, value in data.model_dump(exclude={"category"}).items():
        setattr(product, field, value)
    product.category = category
    db.add(product)
    db.commit()


def _save_discount(db: Session, discount: DiscountCode, data: DiscountIn) -> None:
    taken = db.scalar(
        select(DiscountCode.id).where(
            DiscountCode.code == data.code, DiscountCode.id != discount.id
        )
    )
    if taken is not None:
        raise HTTPException(
            status_code=409, detail=f"The code {data.code} already exists."
        )
    for field, value in data.model_dump().items():
        setattr(discount, field, value)
    db.add(discount)
    db.commit()
