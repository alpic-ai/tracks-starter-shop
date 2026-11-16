from datetime import UTC, datetime
from typing import Annotated, Self

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    model_validator,
)

from app.models import OrderStatus

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
Cents = Annotated[int, Field(ge=0)]
UtcDatetime = Annotated[
    datetime, AfterValidator(lambda value: value.replace(tzinfo=value.tzinfo or UTC))
]


class OrmModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CategoryOut(OrmModel):
    slug: str
    name: str


class ProductOut(OrmModel):
    slug: str
    name: str
    description: str
    emoji: str
    price: int
    stock: int
    category: CategoryOut


class CartLineOut(OrmModel):
    product: ProductOut
    quantity: int
    total: int


class CartOut(OrmModel):
    lines: list[CartLineOut]
    item_count: int
    discount_code: str | None
    subtotal: int
    discount: int
    shipping: int
    total: int
    notices: list[str]


class CartItemIn(BaseModel):
    product: str
    quantity: int = Field(default=1, ge=1)


class QuantityIn(BaseModel):
    quantity: int = Field(ge=1)


class DiscountCodeIn(BaseModel):
    code: Text


class CheckoutIn(BaseModel):
    email: EmailStr
    name: Text
    address_line: Text
    city: Text
    postal_code: Text
    country: Text
    card_number: Text
    card_expiry: Text
    card_cvc: Text


class OrderLineOut(OrmModel):
    product_name: str
    unit_price: int
    quantity: int
    total: int


class OrderSummaryOut(OrmModel):
    number: str
    name: str
    email: str
    total: int
    status: OrderStatus
    created_at: UtcDatetime


class OrderOut(OrderSummaryOut):
    address_line: str
    city: str
    postal_code: str
    country: str
    lines: list[OrderLineOut]
    discount_code: str | None
    subtotal: int
    discount: int
    shipping: int


class AdminOrderOut(OrderOut):
    next_statuses: list[OrderStatus]


class StatusChangeIn(BaseModel):
    status: OrderStatus


class ProductIn(BaseModel):
    slug: Annotated[str, StringConstraints(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")]
    name: Text
    description: Text
    emoji: Text
    price: Cents
    stock: Cents
    category: str
    active: bool = True


class AdminProductOut(ProductOut):
    id: int
    active: bool


class DiscountIn(BaseModel):
    code: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, to_upper=True, min_length=1, max_length=50
        ),
    ]
    percent_off: Annotated[int, Field(ge=1, le=100)] | None = None
    amount_off: Annotated[int, Field(ge=1)] | None = None
    minimum_subtotal: Cents = 0
    active: bool = True

    @model_validator(mode="after")
    def one_kind_of_discount(self) -> Self:
        if (self.percent_off is None) == (self.amount_off is None):
            raise ValueError("Give either a percent off or an amount off.")
        return self


class DiscountOut(OrmModel):
    id: int
    code: str
    percent_off: int | None
    amount_off: int | None
    minimum_subtotal: int
    active: bool


class EmailOut(OrmModel):
    id: int
    to: str
    subject: str
    body: str
    created_at: UtcDatetime


class DashboardOut(BaseModel):
    today_orders: int
    today_revenue: int
    last_30_days_revenue: int
    latest_orders: list[OrderSummaryOut]
    low_stock: list[AdminProductOut]
