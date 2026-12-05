from typing import Literal, Annotated
from pydantic import BaseModel, field_validator, AfterValidator, Field, model_validator
from collections.abc import Collection
from pydantic_core import PydanticCustomError

from app.schemas.configured_schema import ConfiguredSchema
from app.domain.product import Product
from app.domain.product_types import ProductCategory

RoutineTime = Literal["morning", "night"]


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


class Routine[T: RoutineTime](ConfiguredSchema):
    """create actives -> why? some products are marked as serum (AHA, BHA retinols etc. so the mapping
    would allow combinations of retinols and exfoliants which can be pretty heavy, later on we can
    allow for both at the same time. This can be actually possible to combine)"""

    time_of_day: T
    cleanser: Cleanser
    moisturizers: Annotated[tuple[Moisturizer, ...], Field(min_length=1)]
    spf: Spf | None = None
    serum: tuple[Product, ...] | None = None
    peptide: Product | None = None
    retinol: Product | None = None
    exfoliants: tuple[Exfoliant, ...] = Field(default=())

    def products(self) -> list[Product]:
        products = [
            self.cleanser,
            *(self.serum or ()),
            self.peptide,
            self.retinol,
            *self.exfoliants,
            *self.moisturizers,
            self.spf,
        ]
        return list({p.id: p for p in products if p is not None}.values())

    @model_validator(mode="after")
    def exfoliant_retinol_in_night(self):
        if self.time_of_day == "morning" and (self.retinol or self.exfoliants):
            raise PydanticCustomError(
                "retinol_exfoliants_in_morning",
                "Retinol and/or exfoliants used in morning routine.",
            )
        return self

    @model_validator(mode="after")
    def spf_only_in_morning(self):
        if self.time_of_day == "night" and self.spf is not None:
            raise PydanticCustomError(
                "spf_in_night",
                "Spf used in night routine.",
            )
        return self
