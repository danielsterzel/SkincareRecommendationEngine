import json
from pathlib import Path
from pydantic import TypeAdapter, ValidationError
import pytest
from app.service.graph.graph_models import Ingredient, Interaction, Beneficial


def test_graph_json_is_valid():
    graph_json_file = (Path(__file__).resolve().parents[2] / "app" / "service" / "graph" / "graph.json").read_text(
        encoding="utf-8")

    graph_raw = json.loads(graph_json_file)
    adapter = TypeAdapter(dict[str, Ingredient])
    adapter.validate_python(graph_raw)

def test_interaction_without_ingredient_and_category_fails():
    with pytest.raises(ValidationError):
        Interaction(
            interaction_type="positive",
            interaction_effect=[],
            evidence="mock-evidence",
            evidence_source="www.mock-url.com"
        )
def test_interaction_with_category_without_ingredient_passes():


    interaction = Interaction(
            category="acid",
            interaction_type="positive",
            interaction_effect=[],
            evidence="mock-evidence",
            evidence_source="www.mock-url.com"
    )
    assert interaction.category == "acid"

def test_attributes_are_frozen():

    with pytest.raises(ValidationError):
        interaction = Interaction(
                category="acid",
                interaction_type="positive",
                interaction_effect=[],
                evidence="mock-evidence",
                evidence_source="www.mock-url.com"
        )
        interaction.category = "peptide"

def test_interaction_with_category_and_ingredient_pass():
    interaction = Interaction(
        category="acid",
        ingredient="salicylic_acid",
        interaction_type="positive",
        interaction_effect=[],
        evidence="mock-evidence",
        evidence_source="www.mock-url.com"
    )
    assert interaction.ingredient == "salicylic_acid"
    assert interaction.category == "acid"

# def test_partially_verified_status_has_note():
#
#     benefit = Beneficial(
#         concern="redness",
#         potential_benefits=["reduced_redness"],
#         evidence="some-mock-evidence",
#         source="www.mock-url.com",
#         status="partially_verified"
#     )
#
#     assert benefit.note is not None
