from collections.abc import Iterable
from typing import get_args

from app.domain.dataset_mapping import CATEGORY_ALIASES
from app.domain.product import Product
from app.domain.product_types import ProductCategory
from app.service.decision.dataset_schemas import DatasetProduct as DatasetProduct
from app.service.decision.targets import parse_targets

KNOWN_CATEGORIES = frozenset(get_args(ProductCategory))


def to_domain_product(p: DatasetProduct) -> Product | None:
    if p.category is None:
        return None
    category = CATEGORY_ALIASES.get(p.category, p.category)
    if category not in KNOWN_CATEGORIES:
        return None

    return Product.model_validate(
        {
            "id": p.id,
            "brand": p.brand,
            "name": p.product_name,
            "category": category,
            "sub_category": p.sub_category,
            "ingredients": p.ingredients,
            "targets": parse_targets(p.targets),
            "suited_for": {v.value for v in p.suited_for},
            "application_area": p.application_area,
        }
    )


def to_domain_products(products: Iterable[DatasetProduct]) -> list[Product]:
    return [
        product
        for product in (to_domain_product(p) for p in products)
        if product is not None
    ]
