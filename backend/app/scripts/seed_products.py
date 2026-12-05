import asyncio
from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.dependency import AsyncSessionLocal
from app.domain.product import Product as DomainProduct
from app.models import Product
from app.models.brand import Brand
from app.service.decision.dataset_queries import load_products
from app.service.decision.dataset_schemas import DatasetProduct
from app.service.decision.product_mapping import to_domain_product


def actives_of(p: DatasetProduct) -> dict[str, float | None]:
    if p.concentration_ingredient is None:
        return {}
    return {p.concentration_ingredient: p.concentration}


def to_row(p: DatasetProduct, domain: DomainProduct, brand_id: UUID) -> dict:
    return {
        "id": p.id,
        "name": domain.name,
        "brand_id": brand_id,
        "category": domain.category,
        "sub_category": domain.sub_category,
        "ingredients": list(domain.ingredients),
        "actives": actives_of(p),
        "targets": sorted(domain.targets),
        "suited_for": sorted(domain.suited_for),
        "for_sensitive_skin": domain.for_sensitive_skin,
        "application_area": sorted(domain.application_area),
        "size_ml": p.size,
        "price_eur": p.price,
        "source_url": p.source_url,
        "last_verified": p.last_verified,
    }


async def brand_ids(session: AsyncSession, names: set[str]) -> dict[str, UUID]:
    existing = await session.execute(select(Brand).where(Brand.brand_name.in_(names)))
    ids = {b.brand_name: b.id for b in existing.scalars()}

    for name in names - ids.keys():
        brand = Brand(id=uuid4(), brand_name=name)
        session.add(brand)
        ids[name] = brand.id

    await session.flush()
    return ids


async def seed() -> None:
    pairs = [
        (p, domain)
        for p in load_products()
        if p.ingredients is not None
        and (domain := to_domain_product(p)) is not None
    ]

    async with AsyncSessionLocal() as session:
        ids = await brand_ids(session, {p.brand for p, _ in pairs})
        rows = [to_row(p, domain, ids[p.brand]) for p, domain in pairs]

        stmt = insert(Product).values(rows)
        stmt = stmt.on_conflict_do_update(
            index_elements=[Product.id],
            set_={
                column: stmt.excluded[column]
                for column in rows[0]
                if column != "id"
            },
        )
        await session.execute(stmt)
        await session.commit()

    print(f"Seeded {len(rows)} products from {len(ids)} brands")


if __name__ == "__main__":
    asyncio.run(seed())
