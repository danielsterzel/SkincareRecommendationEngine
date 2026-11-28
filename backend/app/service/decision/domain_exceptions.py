class SeverityLabelWeightsException(ValueError):
    """Raised when SeverityLabels and negative_effect_labels have different lengths"""


class LLMOutputParseException(ValueError):
    """Raised when llm returns invalid parsed output"""


class RoutineBuildError(ValueError):
    """Raised when a routine can't be built because required product categories are missing"""

    def __init__(self, missing: list[str]):
        self.missing = missing
        super().__init__(f"Couldn't build routine, missing: {', '.join(missing)}")
