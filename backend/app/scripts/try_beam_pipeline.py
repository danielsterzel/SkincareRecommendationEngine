import asyncio

from app.core.neo4j_client import get_neo4j_driver
from app.core.openai_client import get_openai_client
from app.schemas.initial_analysis import RoutineEvent, UserSkinInformationInput
from app.service.graph.beam_pipeline import beam_pipeline

USER_INPUT = UserSkinInformationInput(concerns=["acne", "redness"], skin_type="oily")


async def main() -> None:
    driver = get_neo4j_driver()

    try:
        async for event in beam_pipeline(
            user_input=USER_INPUT, client=get_openai_client(), driver=driver
        ):
            print(f"[{event.type}] {event.message}")

            if isinstance(event, RoutineEvent):
                for name, routine in (
                    ("MORNING", event.morning),
                    ("NIGHT", event.night),
                ):
                    print(f"\n{name}")
                    for product in routine.products():
                        print(
                            f"  {product.category:<12} {product.brand} — {product.name}"
                        )
                print()
    finally:
        driver.close()


if __name__ == "__main__":
    asyncio.run(main())
