from app.domain.routine import Routine, RoutineTime
from app.domain.typed_products import Spf, Cleanser, Exfoliant, Moisturizer
from app.domain.product import Product
from app.service.graph.cosmetic_scoring.common import Score
from pydantic import Field
from typing import Annotated


class RoutineState[T: RoutineTime](Routine[T]):
    """Routine state in a step of beam search algorithm"""

    time_of_day: T
    cleanser: Cleanser | None = None
    moisturizers: Annotated[tuple[Moisturizer, ...], Field(min_length=1)] | None = None
    spf: Spf | None = None
    serum: tuple[Product, ...] | None = None
    peptide: Product | None = None
    retinol: Product | None = None
    exfoliants: tuple[Exfoliant, ...] | None = None
    products_score: dict[str, Score] = Field(default_factory=dict)
