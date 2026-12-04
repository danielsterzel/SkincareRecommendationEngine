from neo4j import Driver, RoutingControl

from app.domain.skin import SkinBenefit, SkinConcern
from app.service.graph.graph_models import (
    ConfiguredGraphModel,
    InteractionType,
    SideEffect,
    Status,
)

INGREDIENTS_BY_BENEFITS_QUERY = """
MATCH (i:Ingredient)-[r:BENEFICIAL]->(e:Effect)
WHERE e.name IN $concerns
RETURN i.name AS ingredient,
       e.name AS concern,
       r.potential_benefits AS potential_benefits,
       r.status AS status,
       r.key_use_case AS key_use_case
ORDER BY key_use_case DESC, ingredient
"""

INGREDIENTS_BY_ADVERSE_EFFECTS_QUERY = """
MATCH (i:Ingredient)-[r:ADVERSE]->(e:Effect)
WHERE e.name IN $effects
RETURN i.name AS ingredient,
       e.name AS effect,
       r.status AS status
ORDER BY ingredient
"""

INGREDIENT_INTERACTIONS_QUERY = """
MATCH (a:Ingredient)-[r:INTERACTS_WITH]->(b:Ingredient)
WHERE a.name IN $ingredients AND b.name IN $ingredients
RETURN a.name AS ingredient,
       b.name AS other_ingredient,
       null AS via_category,
       r.interaction_type AS interaction_type,
       r.interaction_effect AS interaction_effect
UNION ALL
MATCH (a:Ingredient)-[r:INTERACTS_WITH]->(c:Category)<-[:IN_CATEGORY]-(b:Ingredient)
WHERE a.name IN $ingredients AND b.name IN $ingredients AND a <> b
RETURN a.name AS ingredient,
       b.name AS other_ingredient,
       c.name AS via_category,
       r.interaction_type AS interaction_type,
       r.interaction_effect AS interaction_effect
"""


class IngredientBenefit(ConfiguredGraphModel):
    ingredient: str
    concern: SkinConcern
    potential_benefits: list[SkinBenefit]
    status: Status
    key_use_case: bool


class IngredientAdverseEffect(ConfiguredGraphModel):
    ingredient: str
    effect: SkinConcern | SideEffect
    status: Status


class IngredientInteraction(ConfiguredGraphModel):
    ingredient: str
    other_ingredient: str
    via_category: str | None
    interaction_type: InteractionType
    interaction_effect: list[str]


def get_ingredients_by_benefits(
    driver: Driver, concerns: list[SkinConcern]
) -> list[IngredientBenefit]:
    records, _, _ = driver.execute_query(
        INGREDIENTS_BY_BENEFITS_QUERY,
        {"concerns": concerns},
        routing_=RoutingControl.READ,
    )
    return [IngredientBenefit.model_validate(r.data()) for r in records]


def get_ingredients_by_adverse_effects(
    driver: Driver, effects: list[SkinConcern | SideEffect]
) -> list[IngredientAdverseEffect]:
    records, _, _ = driver.execute_query(
        INGREDIENTS_BY_ADVERSE_EFFECTS_QUERY,
        {"effects": effects},
        routing_=RoutingControl.READ,
    )
    return [IngredientAdverseEffect.model_validate(r.data()) for r in records]


def get_ingredient_interactions(
    driver: Driver, ingredients: list[str]
) -> list[IngredientInteraction]:
    records, _, _ = driver.execute_query(
        INGREDIENT_INTERACTIONS_QUERY,
        {"ingredients": ingredients},
        routing_=RoutingControl.READ,
    )
    return [IngredientInteraction.model_validate(r.data()) for r in records]
