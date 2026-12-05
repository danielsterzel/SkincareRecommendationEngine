from typing import Annotated, get_args, Literal, Callable, Iterable
from neo4j import Driver
from app.service.graph.queries import get_ingredients_by_concerns, IngredientBenefit

from app.domain.routine import (
    RoutineTime,
    Cleanser,
    Moisturizer,
    Spf,
    Product,
    Exfoliant,
    Routine,
)
from app.domain.skin import SkinType, SensitivityLevel, SkinConcern, SkinBenefit, MoisturizerSkinConcern
from pydantic import Field
from app.domain.product_types import CleanserFormulation
import re

"""
pozniej bede chcial zrobic logike ze jak jakis moisturizer ma funkcje dobre occlusiveness i hydration to jeden wystarczy 
w sensie bede mial constrainty ktore beda musialy spelnic 
pozniej
i tez wsm dodam do Aurelii opcje opisywania jak dobry jest dany produkt 
w ten sposob bede mial praktyczne opinie produktów
i w ten sposob bede mogl zmienic ich scoring odpowiednio 


# cleanser_criteria = ["SkinType", "SkinSensitivity", "Allergens", "Formulation Preference: Foaming, Lotion or None"]

# potential improvement: local Model fine-tuned that searches up using RAG the list of
# allergens. Allergens from UE site and mapping of INCI names to common terms like
# nuts allergy, sulfate allergy or intolerance etc.

yes I sometimes write in polish sometimes in english


Include normalizaton from common names of allergens
to INCI terms of ingredients 
to filter 

"""


FORMULATIONS = get_args(CleanserFormulation)

# TODO: use knowledge graph in ingredients for scoring cleanser and moisturizer

type Score = Annotated[float, Field(le=1.0, ge=0.0)]
type Scorer = Callable[..., Score]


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

            if normalized in FORMULATIONS:
                return normalized # type: ignore

        name = cl.name.lower().strip()

        for form in FORMULATIONS:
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

BARRIER_EFFECTS: frozenset[SkinBenefit] = frozenset(
    {"barrier_support", "improved_transepidermal_water_loss"}
)
HYDRATION_EFFECTS: frozenset[SkinBenefit] = frozenset({"improved_hydration"})

MOISTURIZER_CONCERN_PRIORITIES: dict[MoisturizerSkinConcern, tuple[float, float]] = {
    "dryness": (0.7, 0.3),
    "dehydration": (0.8, 0.2),
    "transepidermal_water_loss": (0.2, 0.8),
}


def _ingredient_benefit_value(benefit: IngredientBenefit) -> float:
    value = 0.15 if benefit.status == "verified" else 0.05
    value += 1.0 if benefit.key_use_case else 0.5
    return value


def _saturated_effect_score(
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

    hydration_score = _saturated_effect_score(
        ingredients, beneficial_ingredients, HYDRATION_EFFECTS
    )
    barrier_score = _saturated_effect_score(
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

    hydration_share = sum(
        MOISTURIZER_CONCERN_PRIORITIES[c][0] for c in concerns
    ) / len(concerns)
    barrier_share = sum(
        MOISTURIZER_CONCERN_PRIORITIES[c][1] for c in concerns
    ) / len(concerns)

    hydration_score = _saturated_effect_score(
        ingredients, beneficial_ingredients, HYDRATION_EFFECTS
    )
    barrier_score = _saturated_effect_score(
        ingredients, beneficial_ingredients, BARRIER_EFFECTS
    )

    benefits_weight = 0.65
    score += benefits_weight * hydration_share * hydration_score
    score += benefits_weight * barrier_share * barrier_score

    score = min(max(score, 0.0), 1.0)
    assert 0.0 <= score <= 1.0

    return score

def score_spf(spf: Spf) -> Score:
    score = 0.0
    name = spf.name.lower()

    match = re.search(r"\bspf\s*(\d+)", name)

    if match:
        value = int(match.group(1))

        if value >= 50:
            score += 0.8
        elif value >= 30:
            score += 0.4

    if any(
        label in name
        for label in (
            "uva",
            "pa++++",
            "broad spectrum",
            "broad-spectrum",
        )
    ):
        score += 0.2

    return score


def score_serum():
    """Scoring serums with active ingredient that serves specific purpose"""
    skin_goal = None
    matches_skin_goal = None
    adverse_effects = None


def score_retinol(): ...
def score_peptide():
    """used for reducing fine lines if retinol is not an option"""
    ...


def score_peeling_acid():
    """used mainly for acne"""
    ...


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


# noinspection PyTypeHints
FieldType = Literal[*RoutineState.model_fields.keys()]

def score_routine_state[T: RoutineTime](routine: RoutineState[T]) -> Score:

    scores = routine.products_score.values()
    return sum(scores) / len(scores) if scores else 0.0


def expand_beam[T](
    beam: list[RoutineState[T]],
    candidates,
    field: FieldType,
    scorer: Scorer,
    beam_width,
):

    expanded = []

    for state in beam:
        for candidate in candidates:
            copied = state.model_copy(deep=True)
            setattr(copied, field, candidate)

            copied.products_score[field] = scorer(copied)
            expanded.append(copied)

    expanded.sort(key=score_routine_state, reverse=True)
    return expanded[:beam_width]


def beam_search[T: RoutineTime](
    driver: Driver,
    products_by_category: dict[str, list[Product]],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    allergens: frozenset[str],
    formulation_preference: CleanserFormulation | None,
    concerns: Iterable[SkinConcern],
    time_of_day: T,
    beam_width: int = 3,
) -> list[tuple[Routine[T], Score]]:

    concerns = set(concerns)

    ingredients = get_ingredients_by_concerns(
        driver,
        list(concerns),
    )
    moisturizer_tied = get_ingredients_by_concerns(
        driver,
        list(get_args(MoisturizerSkinConcern))
    )

    moisturizer_concerns: frozenset[MoisturizerSkinConcern] = frozenset(
        c for c in get_args(MoisturizerSkinConcern) if c in concerns
    )

    def moisturizer_scorer(state: RoutineState[T]) -> Score:
        if moisturizer_concerns:
            return score_moisturizer_targeted(
                moisturizer=state.moisturizers[0],
                beneficial_ingredients=moisturizer_tied,
                skin_type=skin_type,
                skin_sensitivity=skin_sensitivity,
                concerns=moisturizer_concerns,
            )

        return score_moisturizer_default(
            moisturizer=state.moisturizers[0],
            beneficial_ingredients=moisturizer_tied,
            skin_type=skin_type,
            skin_sensitivity=skin_sensitivity,
        )

    beam: list[RoutineState[T]] = [
        RoutineState(time_of_day=time_of_day)

    ]

    beam = expand_beam(
        beam=beam,
        candidates=products_by_category.get("cleansers", []),
        field="cleanser",
        scorer=lambda state: score_cleanser(
            cleanser=state.cleanser,
            beneficial_ingredients=ingredients,

            skin_type=skin_type,
            skin_sensitivity=skin_sensitivity,
            allergens=allergens,
            formulation_preference=formulation_preference,
        ),
        beam_width=beam_width,
    )

    beam = expand_beam(
        beam=beam,
        candidates=[
            (m,) for m in products_by_category.get("moisturizers", [])
        ],
        field="moisturizers",
        scorer=moisturizer_scorer,
        beam_width=beam_width,
    )

    if time_of_day == "morning":
        beam = expand_beam(
            beam=beam,
            candidates=products_by_category.get("spf", []),
            field="spf",
            scorer=lambda state: score_spf(state.spf),
            beam_width=beam_width,
        )
    return [
        (
            Routine.model_validate(
                state.model_dump(exclude={"products_score"}, exclude_none=True)
            ),
            score_routine_state(state),
        )
        for state in beam
    ]