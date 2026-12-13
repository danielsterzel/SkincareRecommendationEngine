from typing import Literal, get_args

CleanserFormulation = Literal[
    "lotion", "gel", "micellar_water", "cream", "balm", "foaming", "oil", "emulsion"
]

MoisturizerType = Literal["humectant", "emollient", "occlusive", "barrier_support"]

CLEANSER_FORMULATIONS = frozenset(get_args(CleanserFormulation))

ProductCategory = Literal[
    "cleanser",
    "moisturizer",
    "spf",
    "serum",
    "toner",
    "exfoliant",
    "mask",
    "treatment",
]
