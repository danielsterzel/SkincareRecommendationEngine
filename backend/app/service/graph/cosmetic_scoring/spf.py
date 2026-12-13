from app.domain.typed_products import Spf
import re
from app.service.graph.cosmetic_scoring.common import Score


def score_spf(spf: Spf) -> Score:
    score = 0.0
    name = spf.name.lower()

    match = re.search(r"\bspf\s*(\d+)", name)

    if match:
        value = int(match.group(1))

        if value >= 50:
            score += 0.8
        elif value >= 30:
            score += 0.4

    if any(
        label in name
        for label in (
            "uva",
            "pa++++",
            "broad spectrum",
            "broad-spectrum",
        )
    ):
        score += 0.2

    return score
