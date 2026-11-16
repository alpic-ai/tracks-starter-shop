from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app.deps import DbSession
from app.models import Category, Product
from app.schemas import CategoryOut, ProductOut

router = APIRouter(prefix="/api", tags=["catalog"])


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: DbSession):
    return db.scalars(select(Category).order_by(Category.id)).all()


@router.get("/products", response_model=list[ProductOut])
def list_products(db: DbSession, category: str | None = None, q: str | None = None):
    query = (
        select(Product)
        .join(Product.category)
        .where(Product.active)
        .order_by(Product.id)
    )
    if category:
        query = query.where(Category.slug == category)
    if q:
        query = query.where(Product.name.icontains(q.strip()))
    return db.scalars(query).all()


@router.get("/products/{slug}", response_model=ProductOut)
def get_product(slug: str, db: DbSession):
    return find_active_product(db, slug)


def find_active_product(db: DbSession, slug: str) -> Product:
    product = db.scalar(select(Product).where(Product.slug == slug, Product.active))
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product
