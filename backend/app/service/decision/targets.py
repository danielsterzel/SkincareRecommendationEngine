from app.service.decision.static_data import target_map


def parse_targets(raw: str | None) -> set[str]:
    if not raw:
        return set()
    names = (t.strip().lower().replace("-", " ") for t in raw.split(","))
    return {target_map()[n] for n in names if n in target_map()}
