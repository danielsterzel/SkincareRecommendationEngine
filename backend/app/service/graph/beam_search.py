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


def score_moisturizers(
    moisturizer: Moisturizer,
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    hydrating_ingredients: frozenset[str],
    barrier_supporting_ingredients: frozenset[str],
) -> ProductScore:
    """Skin type match: 0.4; Skin sensitivity match: 0.2 hydration 0.2 barrier support 0.2"""
    score = 0.0
    ingredients = set(moisturizer.ingredients)

    if skin_type in moisturizer.suited_for:
        score += 0.4

    if (
        skin_sensitivity not in ("high", "very_high")
        or moisturizer.for_sensitive_skin
    ):
        score += 0.2

    if ingredients & hydrating_ingredients:
        score += 0.2

    if ingredients & barrier_supporting_ingredients:
        score += 0.2

    return score

def score_spf(spf: Spf) -> ProductScore:
    score = 0.0
    name = spf.name.lower()

    match = re.search(r"\bspf\s*(\d+)", name)

    if match:
        value = int(match.group(1))

        if value >= 50:
            score += 0.8
        elif value >= 30:
            score += 0.4

    if any(label in name for label in (
        "uva",
        "pa++++",
        "broad spectrum",
        "broad-spectrum",
    )):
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
    products_by_category: dict[str, list[Product]],
    skin_type: SkinType,
    skin_sensitivity: SensitivityLevel,
    allergens: frozenset[str],
    formulation_preference: CleanserFormulation,
    hydrating_ingredients: frozenset[str],
    barrier_supporting_ingredients: frozenset[str],
    beam_width: int = 3,
):
    def score_routine(state: RoutineState) -> float:
        score = 0.0

        if state.cleanser is not None:
            score += score_cleanser(
                cleanser=state.cleanser,
                skin_type=skin_type,
                skin_sensitivity=skin_sensitivity,
                allergens=allergens,
                formulation_preference=formulation_preference,
            )

        if state.moisturizers:
            score += score_moisturizers(
                moisturizer=state.moisturizers[0],
                skin_type=skin_type,
                hydrating_ingredients=hydrating_ingredients,
                barrier_supporting_ingredients=barrier_supporting_ingredients,
            )

        if state.spf is not None:
            score += score_spf(state.spf)

        return score / 3

    beam = [RoutineState(time_of_day="morning")]

    beam = expand_beam(
        beam=beam,
        candidates=products_by_category.get("cleansers", []),
        field="cleanser",
        scorer=score_routine,
        beam_width=beam_width,
    )

    beam = expand_beam(
        beam=beam,
        candidates=[
            (m,) for m in products_by_category.get("moisturizers", [])
        ],
        field="moisturizers",
        scorer=score_routine,
        beam_width=beam_width,
    )

    beam = expand_beam(
        beam=beam,
        candidates=products_by_category.get("spf", []),
        field="spf",
        scorer=score_routine,
        beam_width=beam_width,
    )

    return beam