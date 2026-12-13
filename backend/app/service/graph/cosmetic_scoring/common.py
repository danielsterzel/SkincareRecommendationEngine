from typing import Annotated, Callable
from pydantic import Field

from app.domain.skin import SkinBenefit
from app.service.graph.queries import IngredientBenefit

type Score = Annotated[float, Field(le=1.0, ge=0.0)]
type Scorer = Callable[..., Score]


def _ingredient_benefit_value(benefit: IngredientBenefit) -> float:
    value = 0.15 if benefit.status == "verified" else 0.05
    value += 1.0 if benefit.key_use_case else 0.5
    return value


def saturated_effect_score(
    ingredients: set[str],
    beneficial_ingredients: list[IngredientBenefit],
    effects: frozenset[SkinBenefit],
) -> Score:
    best_by_ingredient: dict[str, float] = {}

    for benefit in beneficial_ingredients:
        if benefit.ingredient not in ingredients:
            continue

        if benefit.status not in ("verified", "partially_verified"):
            continue

        if not effects & set(benefit.potential_benefits or []):
            continue

        value = _ingredient_benefit_value(benefit)
        best_by_ingredient[benefit.ingredient] = max(
            best_by_ingredient.get(benefit.ingredient, 0.0), value
        )

    total = sum(best_by_ingredient.values())
    return total / (1 + total)
