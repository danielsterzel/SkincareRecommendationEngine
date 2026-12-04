import json
from pathlib import Path

from neo4j import Driver, GraphDatabase
from pydantic import TypeAdapter

from app.core.settings import settings
from app.service.graph.graph_models import Ingredient

GRAPH_JSON_PATH = Path(__file__).resolve().parent / "graph.json"

NODE_EXCLUDED_FIELDS = {
    "helps_with",
    "may_cause",
    "interacts_with",
    "contraindicated_in",
    "category",
}

CONSTRAINTS = [
    "CREATE CONSTRAINT ingredient_name IF NOT EXISTS FOR (i:Ingredient) REQUIRE i.name IS UNIQUE",
    "CREATE CONSTRAINT effect_name IF NOT EXISTS FOR (e:Effect) REQUIRE e.name IS UNIQUE",
    "CREATE CONSTRAINT category_name IF NOT EXISTS FOR (c:Category) REQUIRE c.name IS UNIQUE",
    "CREATE CONSTRAINT condition_name IF NOT EXISTS FOR (c:Condition) REQUIRE c.name IS UNIQUE",
]

INGREDIENTS_QUERY = """
UNWIND $rows AS row
MERGE (i:Ingredient {name: row.name})
SET i.aliases = row.aliases,
    i.desc = row.desc,
    i.works = row.works,
    i.research_status = row.research_status
"""

CATEGORIES_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MERGE (c:Category {name: row.category})
MERGE (i)-[:IN_CATEGORY]->(c)
"""

BENEFICIAL_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MERGE (e:Effect {name: row.effect})
MERGE (i)-[r:BENEFICIAL]->(e)
SET r.potential_benefits = row.potential_benefits,
    r.evidence = row.evidence,
    r.source = row.source,
    r.status = row.status,
    r.key_use_case = row.key_use_case,
    r.note = row.note
"""

ADVERSE_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MERGE (e:Effect {name: row.effect})
MERGE (i)-[r:ADVERSE]->(e)
SET r.evidence = row.evidence,
    r.source = row.source,
    r.status = row.status
"""

INGREDIENT_INTERACTIONS_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MATCH (t:Ingredient {name: row.target})
MERGE (i)-[r:INTERACTS_WITH]->(t)
SET r.interaction_type = row.interaction_type,
    r.interaction_effect = row.interaction_effect,
    r.evidence = row.evidence,
    r.evidence_source = row.evidence_source
"""

CATEGORY_INTERACTIONS_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MERGE (t:Category {name: row.target})
MERGE (i)-[r:INTERACTS_WITH]->(t)
SET r.interaction_type = row.interaction_type,
    r.interaction_effect = row.interaction_effect,
    r.evidence = row.evidence,
    r.evidence_source = row.evidence_source
"""

CONTRAINDICATIONS_QUERY = """
UNWIND $rows AS row
MATCH (i:Ingredient {name: row.ingredient})
MERGE (c:Condition {name: row.condition})
MERGE (i)-[r:CONTRAINDICATED_IN]->(c)
SET r.evidence = row.evidence,
    r.source = row.source,
    r.status = row.status
"""


def load_graph() -> dict[str, Ingredient]:
    raw = json.loads(GRAPH_JSON_PATH.read_text(encoding="utf-8"))
    return TypeAdapter(dict[str, Ingredient]).validate_python(raw)


def prepare_graph_rows(graph: dict[str, Ingredient]) -> dict[str, list[dict]]:
    rows: dict[str, list[dict]] = {
        "ingredients": [],
        "categories": [],
        "beneficial": [],
        "adverse": [],
        "ingredient_interactions": [],
        "category_interactions": [],
        "contraindications": [],
    }

    for name, ingredient in graph.items():
        rows["ingredients"].append(
            {"name": name, **ingredient.model_dump(exclude=NODE_EXCLUDED_FIELDS)}
        )

        if ingredient.category:
            rows["categories"].append(
                {"ingredient": name, "category": ingredient.category}
            )

        for entry in ingredient.helps_with:
            row = entry.model_dump(exclude={"concern"})
            row.update(
                ingredient=name,
                effect=entry.concern,
                key_use_case=bool(entry.key_use_case),
            )
            rows["beneficial"].append(row)

        for entry in ingredient.may_cause:
            rows["adverse"].append({"ingredient": name, **entry.model_dump()})

        for entry in ingredient.interacts_with:
            row = entry.model_dump(exclude={"ingredient", "category"})
            row["ingredient"] = name
            if entry.ingredient:
                rows["ingredient_interactions"].append(
                    {**row, "target": entry.ingredient}
                )
            else:
                rows["category_interactions"].append({**row, "target": entry.category})

        for entry in ingredient.contraindicated_in:
            rows["contraindications"].append({"ingredient": name, **entry})

    return rows


def import_graph(driver: Driver) -> None:
    for constraint in CONSTRAINTS:
        driver.execute_query(constraint)

    rows = prepare_graph_rows(load_graph())

    driver.execute_query(INGREDIENTS_QUERY, {"rows": rows["ingredients"]})
    driver.execute_query(CATEGORIES_QUERY, {"rows": rows["categories"]})
    driver.execute_query(BENEFICIAL_QUERY, {"rows": rows["beneficial"]})
    driver.execute_query(ADVERSE_QUERY, {"rows": rows["adverse"]})
    driver.execute_query(
        INGREDIENT_INTERACTIONS_QUERY, {"rows": rows["ingredient_interactions"]}
    )
    driver.execute_query(
        CATEGORY_INTERACTIONS_QUERY, {"rows": rows["category_interactions"]}
    )
    driver.execute_query(CONTRAINDICATIONS_QUERY, {"rows": rows["contraindications"]})


if __name__ == "__main__":
    with GraphDatabase.driver(
        settings.neo4j_uri, auth=(settings.neo4j_db, settings.neo4j_db_password)
    ) as driver:
        import_graph(driver)
