from typing import Literal, Iterable
from neo4j import Driver

from app.domain.product import Product
from app.domain.routine import RoutineTime, Routine
from app.domain.product_types import CleanserFormulation
from app.domain.skin import (
    SkinType,
    SensitivityLevel,
    SkinConcern,
    MoisturizerSkinConcern,
    MOISTURIZER_SKIN_CONCERNS,
    RETINOID_SKIN_CONCERNS,
)

from app.service.graph.queries import get_ingredients_by_concerns
from app.service.graph.routine_state import RoutineState

from app.service.graph.cosmetic_scoring.common import Score, Scorer
from app.service.graph.cosmetic_scoring.cleanser import score_cleanser
from app.service.graph.cosmetic_scoring.spf import score_spf
from app.service.graph.cosmetic_scoring.retinoids import score_retinoid
from app.service.graph.cosmetic_scoring.moisturizer import (
    score_moisturizer_targeted,
    score_moisturizer_default,
    BARRIER_EFFECTS,
)
from app.service.graph.cosmetic_scoring.common import saturated_effect_score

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

RETINOID_INGREDIENTS = frozenset(
    {
        "retinol",
        "retinal",
        "retinaldehyde",
    }
)

# noinspection PyTypeHints
FieldType = Literal[*RoutineState.model_fields.keys()]


def score_routine_state[T: RoutineTime](
    routine: RoutineState[T],
) -> Score:
    scores = routine.products_score.values()

    return sum(scores) / len(scores) if scores else 0.0


def expand_beam[T: RoutineTime](
    beam: list[RoutineState[T]],
    candidates,
    field: FieldType,
    scorer: Scorer,
    beam_width: int,
) -> list[RoutineState[T]]:
    expanded = []

    for state in beam:
        for candidate in candidates:
            copied = state.model_copy(deep=True)
            setattr(copied, field, candidate)

            copied.products_score[field] = scorer(copied)
            expanded.append(copied)

    expanded.sort(key=score_routine_state, reverse=True)

    print(f"\n=== {field}: {len(expanded)} options, keeping {beam_width} ===")

    for rank, state in enumerate(expanded[:10], start=1):
        picked = getattr(state, field)
        products = picked if isinstance(picked, tuple) else (picked,)

        names = (
            ", ".join(f"{p.brand} — {p.name}" for p in products if p is not None)
            or "Skipped"
        )

        kept = "KEPT" if rank <= beam_width else "    "

        print(
            f"{kept} {rank:>2}. step={state.products_score[field]:.3f} "
            f"total={score_routine_state(state):.3f}  {names}"
        )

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

    moisturizer_concerns: frozenset[MoisturizerSkinConcern] = frozenset(
        c for c in MOISTURIZER_SKIN_CONCERNS if c in concerns
    )

    retinoid_concerns = concerns & RETINOID_SKIN_CONCERNS

    ingredients = get_ingredients_by_concerns(
        driver,
        list(concerns),
    )

    moisturizer_tied = get_ingredients_by_concerns(
        driver,
        list(MOISTURIZER_SKIN_CONCERNS),
    )

    def base_candidates(category: str) -> list[Product]:
        return [
            product
            for product in products_by_category.get(category, [])
            if not RETINOID_INGREDIENTS & set(product.ingredients)
            and not allergens & set(product.ingredients)
        ]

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

    beam: list[RoutineState[T]] = [RoutineState(time_of_day=time_of_day)]

    beam = expand_beam(
        beam=beam,
        candidates=base_candidates("cleansers"),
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
        candidates=[(m,) for m in base_candidates("moisturizers")],
        field="moisturizers",
        scorer=moisturizer_scorer,
        beam_width=beam_width,
    )

    if time_of_day == "morning":
        beam = expand_beam(
            beam=beam,
            candidates=base_candidates("spf"),
            field="spf",
            scorer=lambda state: score_spf(state.spf),
            beam_width=beam_width,
        )

    if time_of_day == "night" and retinoid_concerns:
        retinoid_tied = get_ingredients_by_concerns(
            driver,
            list(retinoid_concerns),
        )

        retinoid_candidates = [
            product
            for category in ("serums", "moisturizers", "treatments")
            for product in products_by_category.get(category, [])
            if RETINOID_INGREDIENTS & set(product.ingredients)
            and not allergens & set(product.ingredients)
        ]

        def retinoid_scorer(state: RoutineState[T]) -> Score:
            if state.retinol is None:
                return 0.5

            barrier_support_score = saturated_effect_score(
                set(state.moisturizers[0].ingredients),
                moisturizer_tied,
                BARRIER_EFFECTS,
            )

            return score_retinoid(
                state.retinol,
                beneficial_ingredients=retinoid_tied,
                skin_concerns=list(concerns),
                barrier_support_score=barrier_support_score,
                skin_type=skin_type,
                skin_sensitivity=skin_sensitivity,
            )

        if retinoid_candidates:
            beam = expand_beam(
                beam=beam,
                candidates=[None, *retinoid_candidates],
                field="retinol",
                scorer=retinoid_scorer,
                beam_width=beam_width,
            )

    return [
        (
            Routine.model_validate(
                state.model_dump(
                    exclude={"products_score"},
                    exclude_none=True,
                )
            ),
            score_routine_state(state),
        )
        for state in beam
    ]
