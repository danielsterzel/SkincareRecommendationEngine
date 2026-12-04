import json
from functools import cache
from pathlib import Path
from types import MappingProxyType

DECISION_DIR = Path(__file__).resolve().parent
DATA_DIR = DECISION_DIR / "data"
PROMPTS_DIR = DECISION_DIR / "prompts"

NORMALIZED_TARGETS_PATH = DATA_DIR / "normalized-targets.json"
ALLERGENS_PATH = DATA_DIR / "allergen_inci_terms.json"
POTENTIALLY_IRRITATING_INGREDIENTS_PATH = (
    DATA_DIR / "potentially-irritating-ingredients.json"
)


def normalize_ingredient_name(name: str) -> str:
    return name.strip().lower().replace("-", " ")


def _normalize_term(term: str) -> str:
    return term.strip().lower()


@cache
def load_prompt(name: str) -> str:
    return (PROMPTS_DIR / name).read_text(encoding="utf-8")


@cache
def load_normalized_targets() -> dict:
    return json.loads(NORMALIZED_TARGETS_PATH.read_text(encoding="utf-8"))


@cache
def target_map() -> dict[str, str]:
    return {
        t["original_name"]: t["normalized_name"]
        for t in load_normalized_targets()["normalized_targets"]
    }


@cache
def load_allergen_terms() -> MappingProxyType[str, tuple[str, ...]]:
    raw = json.loads(ALLERGENS_PATH.read_text(encoding="utf-8"))
    return MappingProxyType(
        {
            _normalize_term(k): tuple(_normalize_term(t) for t in v)
            for k, v in raw.items()
        }
    )


@cache
def load_irritating_ingredients() -> frozenset[str]:
    raw = json.loads(
        POTENTIALLY_IRRITATING_INGREDIENTS_PATH.read_text(encoding="utf-8")
    )
    return frozenset(
        normalize_ingredient_name(name)
        for name in raw["potentially_irritating_actives"]
    )
