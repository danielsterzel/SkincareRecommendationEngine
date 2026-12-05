from typing import Literal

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

CleanserFormulation = Literal[
    "lotion", "gel", "micellar_water", "cream", "balm", "foaming", "oil", "emulsion"
]

MoisturizerType = Literal["humectant", "emollient", "occlusive", "barrier_support"]
