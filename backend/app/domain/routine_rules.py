from app.domain.product_types import ProductCategory

NIGHT_ONLY_ACTIVES: frozenset[str] = frozenset({"retinol", "retinal", "aha", "bha"})
MORNING_ONLY_CATEGORIES: frozenset[ProductCategory] = frozenset({"spf"})
CATEGORY_ORDER: tuple[ProductCategory, ...] = (
    "cleanser",
    "toner",
    "exfoliant",
    "serum",
    "treatment",
    "mask",
    "moisturizer",
    "spf",
)
