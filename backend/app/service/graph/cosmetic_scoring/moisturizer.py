from __future__ import annotations

from app.domain.typed_products import Moisturizer
from app.domain.skin import (
    SkinBenefit,
    MoisturizerSkinConcern,
    SensitivityLevel,
    SkinType,
)
from app.service.graph.cosmetic_scoring.common import Score, saturated_effect_score
from app.service.graph.queries import IngredientBenefit


def _moisturizer_base_score(
    moisturizer: Moisturizer,
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    skin_type_weight: float,
    sensitivity_weight: float,
) -> Score:
    if moisturizer.category != "moisturizer":
        raise ValueError("Passed product is not moisturizer")

    score = 0.0

    if skin_type in moisturizer.suited_for:
        score += skin_type_weight

    if skin_sensitivity not in ("high", "very_high") or moisturizer.for_sensitive_skin:
        score += sensitivity_weight

    return score


def score_moisturizer_default(
    moisturizer: Moisturizer,
    beneficial_ingredients: list[IngredientBenefit],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
) -> Score:
    ingredients = set(moisturizer.ingredients)

    score = _moisturizer_base_score(
        moisturizer,
        skin_type,
        skin_sensitivity,
        skin_type_weight=0.3,
        sensitivity_weight=0.2,
    )

    hydration_score = saturated_effect_score(
        ingredients, beneficial_ingredients, HYDRATION_EFFECTS
    )
    barrier_score = saturated_effect_score(
        ingredients, beneficial_ingredients, BARRIER_EFFECTS
    )

    score += 0.25 * hydration_score
    score += 0.25 * barrier_score

    score = min(max(score, 0.0), 1.0)
    assert 0.0 <= score <= 1.0

    return score


def score_moisturizer_targeted(
    moisturizer: Moisturizer,
    beneficial_ingredients: list[IngredientBenefit],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    concerns: frozenset[MoisturizerSkinConcern],
) -> Score:
    if not concerns:
        raise ValueError("Targeted moisturizer scoring requires at least one concern")

    ingredients = set(moisturizer.ingredients)

    score = _moisturizer_base_score(
        moisturizer,
        skin_type,
        skin_sensitivity,
        skin_type_weight=0.2,
        sensitivity_weight=0.15,
    )

    hydration_share = sum(MOISTURIZER_CONCERN_PRIORITIES[c][0] for c in concerns) / len(
        concerns
    )
    barrier_share = sum(MOISTURIZER_CONCERN_PRIORITIES[c][1] for c in concerns) / len(
        concerns
    )

    hydration_score = saturated_effect_score(
        ingredients, beneficial_ingredients, HYDRATION_EFFECTS
    )
    barrier_score = saturated_effect_score(
        ingredients, beneficial_ingredients, BARRIER_EFFECTS
    )

    benefits_weight = 0.65
    score += benefits_weight * hydration_share * hydration_score
    score += benefits_weight * barrier_share * barrier_score

    score = min(max(score, 0.0), 1.0)
    assert 0.0 <= score <= 1.0

    return score


BARRIER_EFFECTS: frozenset[SkinBenefit] = frozenset(
    {"barrier_support", "improved_transepidermal_water_loss"}
)
HYDRATION_EFFECTS: frozenset[SkinBenefit] = frozenset({"improved_hydration"})

MOISTURIZER_CONCERN_PRIORITIES: dict[MoisturizerSkinConcern, tuple[float, float]] = {
    "dryness": (0.7, 0.3),
    "dehydration": (0.8, 0.2),
    "transepidermal_water_loss": (0.2, 0.8),
}
