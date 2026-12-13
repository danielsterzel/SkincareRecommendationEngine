from app.domain.product_types import CleanserFormulation, CLEANSER_FORMULATIONS
from app.domain.typed_products import Cleanser
from app.domain.skin import SkinType, SensitivityLevel
from app.service.graph.queries import IngredientBenefit
from app.service.graph.cosmetic_scoring.common import Score


def score_cleanser(
    cleanser: Cleanser,
    beneficial_ingredients: list[IngredientBenefit],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    allergens: frozenset[str],
    formulation_preference: CleanserFormulation | None,
) -> Score:
    score = 0.0
    ingredients = set(cleanser.ingredients)

    def cleanser_formulation(cl: Cleanser) -> CleanserFormulation | None:
        if cl.sub_category:
            normalized = cl.sub_category.strip().lower().replace("-", "_")

            if normalized in CLEANSER_FORMULATIONS:
                return normalized  # type: ignore

        name = cl.name.lower().strip()

        for form in CLEANSER_FORMULATIONS:
            if form.replace("_", " ") in name:
                return form

        return None

    if cleanser.category != "cleanser":
        raise ValueError("Passed product is not cleanser")

    if allergens & ingredients:
        return 0.0

    if skin_type in cleanser.suited_for:
        score += 0.2

    if skin_sensitivity not in ("high", "very_high") or cleanser.for_sensitive_skin:
        score += 0.1

    if formulation_preference is not None:
        formulation = cleanser_formulation(cleanser)
        score += 0.1 if formulation == formulation_preference else 0.0

    benefits_score = 0.0

    for benefit in beneficial_ingredients:
        if benefit.ingredient not in ingredients:
            continue

        if benefit.status != "verified":
            continue

        benefits_score += 1.0 if benefit.key_use_case else 0.5

    score += 0.6 * (benefits_score / (1 + benefits_score))

    assert 0.0 <= score <= 1.0

    return score
