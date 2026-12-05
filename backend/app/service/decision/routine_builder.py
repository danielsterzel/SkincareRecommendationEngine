from app.domain.product import Product
from app.domain.product_types import ProductCategory
from app.domain.routine import RoutineTime, Routine
from app.service.decision.domain_exceptions import RoutineBuildError
from itertools import islice


def best_of_category(
    ranked: list[Product], category: ProductCategory
) -> Product | None:
    return next((p for p in ranked if p.category == category), None)


def top_of_category(
    ranked: list[Product], category: ProductCategory, k: int = 3
) -> list[Product]:

    return list(islice((p for p in ranked if p.category == category), k))


# TODO: stream each picked step (RoutineStepEvent) so frontend shows "Searching for cleanser..." -> card pops in
def build_routine(ranked: list[Product], time_of_day: RoutineTime) -> Routine:
    # TODO: Correct this function so that it:
    #  - return moisturizer that is occlusive and hydrating enough or multiple (one occlusive, one hydrating)
    #  - divide serums by active ingredients or their purpose (hydrating etc.)
    #  - further development on spf selection (if uses retinol or aha/bha acids: more protection, etc.)
    #  - other improvements are required as well (open category of improvements)

    cleanser = best_of_category(ranked, "cleanser")
    moisturizer = best_of_category(ranked, "moisturizer")
    spf = best_of_category(ranked, "spf")

    required = {"cleanser": cleanser, "moisturizer": moisturizer, "spf": spf}
    missing = [name for name, product in required.items() if product is None]
    if cleanser is None or moisturizer is None or spf is None:
        raise RoutineBuildError(missing)

    serum = best_of_category(ranked, "serum")

    return Routine(
        time_of_day=time_of_day,
        cleanser=cleanser,
        moisturizers=(moisturizer,),
        spf=spf if time_of_day == "morning" else None,
        serum=(serum,) if serum else (),
    )
