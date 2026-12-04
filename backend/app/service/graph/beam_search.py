from typing import Annotated, get_args, Literal, Callable

from app.domain.routine import (
    RoutineTime,
    Cleanser,
    Moisturizer,
    Spf,
    Product,
    Exfoliant,
    Routine,
)
from app.domain.skin import SkinType, SensitivityLevel
from pydantic import Field
from app.domain.product_types import CleanserFormulation

FORMULATIONS = get_args(CleanserFormulation)

# TODO: use knowledge graph in ingredients for scoring cleanser and moisturizer

type ProductScore = Annotated[float, Field(le=1.0, ge=0.0)]
type Scorer = Callable[..., ProductScore]

def score_cleanser(
    cleanser: Cleanser,
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    allergens: frozenset[str],
    formulation_preference: CleanserFormulation | None,
) -> ProductScore:
    # cleanser_criteria = ["SkinType", "SkinSensitivity", "Allergens", "Formulation Preference: Foaming, Lotion or None"]

    # potential improvement: local Model fine-tuned that searches up using RAG the list of
    # allergens. Allergens from UE site and mapping of INCI names to common terms like
    # nuts allergy, sulfate allergy or intolerance etc.

    score = 0.0

    def cleanser_formulation(cl: Cleanser) -> CleanserFormulation | None:
        if cl.sub_category:
            normalized = cl.sub_category.strip().lower().replace("-", "_")

            if normalized in FORMULATIONS:
                return normalized

        name = cl.name.lower().strip()

        for form in FORMULATIONS:
            if form.replace("_", " ") in name:
                return form

        return None

    if cleanser.category != "cleanser":
        raise ValueError("Passed product is not cleanser")

    if any(allergen in cleanser.ingredients for allergen in allergens):
        return 0.0

    if skin_type in cleanser.suited_for:
        score += 0.5
    if cleanser.for_sensitive_skin and (skin_sensitivity in ("high", "very_high")):
        score += 0.4
    if formulation_preference is not None:
        formulation = cleanser_formulation(cleanser)
        score += 0.1 if formulation == formulation_preference else 0.0

    return score


def score_moisturizers(moisturizer: Moisturizer, skin_type: SkinType, skin_sensitivity: SensitivityLevel):
    moisturizer_occlusive = None
    moisturizer_hydrating = None
    moisturizer_hybrid = None

    ...


def score_spf():
    uvb = None
    uva = None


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


# noinspection PyTypeHints
FieldType = Literal[*RoutineState.model_fields.keys()]

def expand_beam[T](beam: list[RoutineState[T]], candidates, field: FieldType, scorer: Scorer , beam_width):

    expanded = []

    for state in beam:
        for candidate in candidates:
            copied = state.model_copy(deep=True)
            setattr(copied, field, candidate)

            score = scorer(copied)
            expanded.append((score, copied))

    expanded.sort(key=lambda x: x[0], reverse=True)
    return [state for score, state in expanded[:beam_width]]

def beam_search(
    products_by_category: dict[str, Product],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    allergens: frozenset[str],
    formulation_preference: CleanserFormulation,
    beam_width: int = 3,
):
    ...
    current_fulfilled_goals = None
    current_active_ingredients = set()  # no duplicates except if applicable
    # - humectants ok kinda, same for emollients,
    # -  Retinol, niacinamide, etc. only one of each max

    beam = [RoutineState(time_of_day="morning")]
    cleansers = products_by_category.get("cleansers", [])

    beam = expand_beam(
        beam=beam,
        candidates=cleansers,
        field="cleanser",
        scorer=lambda state: score_cleanser(
            cleanser=state.cleanser,
            skin_type=skin_type,
            skin_sensitivity=skin_sensitivity,
            allergens=allergens,
            formulation_preference=formulation_preference,
        ),
        beam_width=beam_width,
    )
