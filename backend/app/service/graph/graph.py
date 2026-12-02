import json
from pathlib import Path
from neo4j import GraphDatabase

GRAPH_JSON = (Path(__file__).resolve().parent / "graph.json").read_text(encoding='utf-8')
print(json.loads(GRAPH_JSON))



def prepare_graph_json(graph_raw: dict) -> dict:
    ingredients = []
    for ingredient_id, data in graph_raw.items():
        category = data.get("category", None)
        aliases = data.get("aliases", [])
        works = data.get("works", None)
        research_status = data.get("research_status")

        ingredient_fields = {
            'id': ingredient_id,
            'category': category,
            'aliases': aliases,
            'works': works,
            'research_status': research_status
        }

        ingredients.append(ingredient_fields)




# db = GraphDatabase()

# with db.driver("")
