from collections.abc import AsyncIterator

from neo4j import Driver
from openai import OpenAI

from app.domain.product import Product
from app.domain.routine import Routine, RoutineTime
from app.schemas.initial_analysis import (
    AnalysisEvent,
    CompletedEvent,
    ContextEvent,
    MockProductSchema,
    RoutineEvent,
    StatusEvent,
    UserSkinInformationInput,
)
from app.service.decision.dataset_queries import load_products
from app.service.decision.decision_engine import (
    build_reasons,
    drop_size_variants,
    exclude_negative_products,
)
from app.service.decision.llm_utils import openai_user_skin_context_inference
from app.service.decision.product_mapping import to_domain_products
from app.service.graph.beam_search import beam_search

CATEGORY_KEYS = {
    "cleanser": "cleansers",
    "moisturizer": "moisturizers",
    "spf": "spf",
    "serum": "serums",
    "treatment": "treatments",
}


def group_by_category(products: list[Product]) -> dict[str, list[Product]]:
    grouped: dict[str, list[Product]] = {key: [] for key in CATEGORY_KEYS.values()}

    for product in products:
        key = CATEGORY_KEYS.get(product.category)
        if key is not None:
            grouped[key].append(product)

    return grouped


async def beam_pipeline(
    user_input: UserSkinInformationInput, client: OpenAI, driver: Driver
) -> AsyncIterator[AnalysisEvent]:
    yield StatusEvent(message="Analyzing your skin...")

    ctx = openai_user_skin_context_inference(client, user_input.model_dump_json())

    yield ContextEvent(
        message=f"Targeted concerns: {', '.join(ctx.skin_concerns)}. "
        + f"Selected skin type: {ctx.skin_type or 'unknown'}"
    )

    if ctx.skin_type is None:
        yield StatusEvent(message="Skin type is needed to build a routine")
        yield CompletedEvent(message="No routine built", data=[])
        return

    dataset_products = drop_size_variants(
        exclude_negative_products(load_products(), ctx)
    )
    dataset_by_id = {p.id: p for p in dataset_products}
    products_by_category = group_by_category(to_domain_products(dataset_products))

    allergens = frozenset(
        term for allergen in ctx.allergens for term in allergen.inci_terms
    )

    def search(time_of_day: RoutineTime) -> list[tuple[Routine, float]]:
        return beam_search(
            driver=driver,
            products_by_category=products_by_category,
            skin_type=ctx.skin_type,
            skin_sensitivity=ctx.skin_sensitivity,
            allergens=allergens,
            formulation_preference=None,
            concerns=ctx.skin_concerns,
            time_of_day=time_of_day,
        )

    morning = search("morning")
    night = search("night")

    if not morning or not night:
        yield StatusEvent(message="Not enough products to build a routine")
        yield CompletedEvent(message="No routine built", data=[])
        return

    morning_routine, morning_score = morning[0]
    night_routine, night_score = night[0]

    picked = {p.id: p for p in morning_routine.products() + night_routine.products()}

    yield RoutineEvent(
        morning=morning_routine,
        night=night_routine,
        candidates={
            "cleanser": [r.cleanser for r, _ in morning],
            "moisturizer": [r.moisturizers[0] for r, _ in morning],
            "spf": [r.spf for r, _ in morning if r.spf is not None],
        },
        reasons={
            pid: build_reasons(dataset_by_id[pid], ctx)
            for pid in picked
            if pid in dataset_by_id
        },
        scores={pid: (morning_score + night_score) / 2 for pid in picked},
        concerns=ctx.skin_concerns,
    )

    yield CompletedEvent(
        message="Proposed products for your skin",
        data=[
            MockProductSchema(
                brand=p.brand,
                name=p.name,
                reasons=build_reasons(dataset_by_id[p.id], ctx),
                wsm_score=max((morning_score + night_score) / 2, 1e-6),
            )
            for p in picked.values()
            if p.id in dataset_by_id
        ],
    )
