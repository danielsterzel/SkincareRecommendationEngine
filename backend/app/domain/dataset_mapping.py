from app.domain.product_types import ProductCategory
from app.domain.skin import SkinType

CATEGORY_ALIASES: dict[str, ProductCategory] = {"sunscreen": "spf", "masque": "mask"}

ALL_SKIN_TYPES_VALUE = "all-skin-types"
SENSITIVE_SKIN_VALUE = "sensitive-skin"
DATA_SET_SKIN_TYPES: dict[str, SkinType] = {
    "dry-skin": "dry",
    "oily-skin": "oily",
    "combination-skin": "combination",
    "normal-skin": "normal",
}
