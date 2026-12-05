from app.schemas.configured_schema import ConfiguredSchema
from uuid import UUID
from app.domain.product_types import ProductCategory
from app.domain.skin import SkinConcern


class RoutineStepRead(ConfiguredSchema):
    id: UUID
    brand: str
    product_name: str
    category: ProductCategory
    how_to_use: str
    helps_with: list[SkinConcern]


class RoutinesRead(ConfiguredSchema):
    morning: list[RoutineStepRead]
    night: list[RoutineStepRead]
