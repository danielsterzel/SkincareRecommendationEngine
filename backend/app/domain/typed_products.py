from typing import Annotated

from pydantic import AfterValidator
from pydantic_core import PydanticCustomError

from app.domain.product import Product
from app.domain.product_types import ProductCategory


def of_category(category: ProductCategory) -> AfterValidator:
    def check(p: Product) -> Product:
        if p.category != category:
            raise PydanticCustomError(
                "wrong_category",
                "Expected {expected}, got {category} (product {product_id})",
                {"expected": category, "category": p.category, "product_id": str(p.id)},
            )
        return p

    return AfterValidator(check)


Cleanser = Annotated[Product, of_category("cleanser")]
Moisturizer = Annotated[Product, of_category("moisturizer")]
Spf = Annotated[Product, of_category("spf")]
Exfoliant = Annotated[Product, of_category("exfoliant")]
Treatment = Annotated[Product, of_category("treatment")]
