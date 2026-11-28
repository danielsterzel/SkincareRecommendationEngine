from pathlib import Path
from functools import cache
import json

NORMALIZED_TARGETS_PATH = (
    Path(__file__).resolve().parent / "data" / "normalized-targets.json"
)


@cache
def target_map() -> dict[str, str]:
    raw = json.loads(NORMALIZED_TARGETS_PATH.read_text(encoding="utf-8"))
    return {t["original_name"]: t["normalized_name"] for t in raw["normalized_targets"]}


def parse_targets(raw: str | None) -> set[str]:
    if not raw:
        return set()
    names = (t.strip().lower().replace("-", " ") for t in raw.split(","))
    return {target_map()[n] for n in names if n in target_map()}
