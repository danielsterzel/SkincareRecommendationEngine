from collections.abc import Iterable, Mapping
from typing import Any, get_args
from uuid import UUID

from pydantic import ConfigDict, Field, field_validator, model_validator

from app.domain.dataset_mapping import (
    ALL_SKIN_TYPES_VALUE,
    CATEGORY_ALIASES,
    DATA_SET_SKIN_TYPES,
    SENSITIVE_SKIN_VALUE,
)
from app.domain.product_types import ProductCategory
from app.domain.skin import SkinConcern, SkinType
from app.schemas.configured_schema import ConfiguredSchema


class Product(ConfiguredSchema):
    model_config = ConfigDict(**ConfiguredSchema.model_config, frozen=True)

    id: UUID
    brand: str
    name: str
    category: ProductCategory
    sub_category: str | None = None
    ingredients: tuple[str, ...] = ()
    targets: frozenset[SkinConcern] = frozenset()
    actives: Mapping[str, float | None] = Field(default_factory=dict)
    suited_for: frozenset[SkinType] = frozenset()
    # allowed_times: frozenset[RoutineTime]
    for_sensitive_skin: bool = False
    application_area: frozenset[str] = frozenset()

    @model_validator(mode="before")
    @classmethod
    def derive_sensitive_skin(cls, data: Any) -> Any:
        if not isinstance(data, dict):
            return data
        raw = data.get("suited_for") or ()
        return {**data, "for_sensitive_skin": SENSITIVE_SKIN_VALUE in raw}

    @field_validator("category", mode="before")
    @classmethod
    def normalize_category(cls, v: str) -> str:
        return CATEGORY_ALIASES.get(v, v)

    @field_validator("suited_for", mode="before")
    @classmethod
    def normalize_suited_for(cls, vals: Iterable[str] | None) -> frozenset[str]:
        raw = set(vals or ())
        if ALL_SKIN_TYPES_VALUE in raw:
            return frozenset(get_args(SkinType))
        return frozenset(
            DATA_SET_SKIN_TYPES[v] for v in raw if v in DATA_SET_SKIN_TYPES
        )

    @field_validator("ingredients", mode="before")
    @classmethod
    def none_means_no_ingredients(cls, v: Iterable[str] | None) -> tuple[str, ...]:
        return tuple(v or ())

    @field_validator("targets", mode="before")
    @classmethod
    def keep_known_concerns(cls, v: Iterable[str] | None) -> frozenset[str]:
        known = set(get_args(SkinConcern))
        return frozenset(t for t in (v or ()) if t in known)

    @field_validator("application_area", mode="before")
    @classmethod
    def split_application_area(cls, v: str | Iterable[str] | None) -> frozenset[str]:
        if v is None:
            return frozenset()
        if isinstance(v, str):
            return frozenset(part.strip() for part in v.split(",") if part.strip())
        return frozenset(v)
