from app.domain.product import Product
from app.domain.skin import (
    SkinConcern,
    SkinType,
    SensitivityLevel,
    RETINOID_SKIN_CONCERNS,
)
from app.service.graph.queries import IngredientBenefit
from app.service.graph.cosmetic_scoring.common import Score


def score_retinoid(
    retinol: Product,
    beneficial_ingredients: list[IngredientBenefit],
    skin_concerns: list[SkinConcern],
    barrier_support_score: Score,
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
) -> Score:
    ingredients = set(retinol.ingredients)

    if "retinal" in ingredients:
        ingredients.add("retinaldehyde")

    concerns = set(skin_concerns) & RETINOID_SKIN_CONCERNS

    if not concerns:
        return 0.0

    concern_scores = {concern: 0.0 for concern in concerns}

    for benefit in beneficial_ingredients:
        if benefit.ingredient not in {"retinol", "retinaldehyde"}:
            continue

        if benefit.ingredient not in ingredients:
            continue

        if benefit.concern not in concerns:
            continue

        if benefit.status != "verified":
            continue

        value = 1.0 if benefit.key_use_case else 0.5

        concern_scores[benefit.concern] = max(
            concern_scores[benefit.concern],
            value,
        )

    score = sum(concern_scores.values()) / len(concerns)

    penalty = 0.0

    if skin_type == "dry":
        penalty += 0.15

    if "dryness" in skin_concerns:
        penalty += 0.15

    if skin_sensitivity == "high":
        penalty += 0.2
    elif skin_sensitivity == "very_high":
        penalty += 0.35

    penalty *= 1.0 - 0.5 * barrier_support_score

    score = max(0.0, score - penalty)

    assert 0.0 <= score <= 1.0

    return score
