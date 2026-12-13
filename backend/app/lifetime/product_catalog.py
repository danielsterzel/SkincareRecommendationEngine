from functools import cache
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.repositories.product import ProductRepository
from app.domain.product import Product
from app.models.product import Product as ProductRow

_products: tuple[Product, ...] | None = None


def to_domain(row: ProductRow) -> Product:
    return Product.model_construct(
        id=row.id,
        brand=row.brand.brand_name,
        name=row.name,
        category=row.category,
        sub_category=row.sub_category,
        ingredients=tuple(row.ingredients or ()),
        targets=frozenset(row.targets),
        actives=dict(row.actives),
        suited_for=frozenset(row.suited_for),
        for_sensitive_skin=row.for_sensitive_skin,
        application_area=frozenset(row.application_area),
    )


async def hydrate(session: AsyncSession) -> None:
    global _products
    rows = await ProductRepository(session).get_all_with_brand()
    _products = tuple(to_domain(row) for row in rows)
    products_by_id.cache_clear()


def all_products() -> tuple[Product, ...]:
    if _products is None:
        raise RuntimeError("Product catalog is not hydrated")
    return _products


@cache
def products_by_id() -> dict[UUID, Product]:
    return {p.id: p for p in all_products()}
