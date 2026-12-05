from collections.abc import Iterable
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.repositories.routine import RoutineRepository
from app.domain.routine import Routine as DomainRoutine
from app.domain.skin import SkinConcern
from app.models.routine import Routine
from app.models.routine_item import RoutineItem


class RoutineDbService:
    def __init__(self, db: AsyncSession):
        self.repository = RoutineRepository(db)

    async def get_by_user_id(self, user_id: UUID) -> list[Routine]:
        return await self.repository.get_by_user_id(user_id)

    async def replace(
        self,
        user_id: UUID,
        routine: DomainRoutine,
        concerns: Iterable[SkinConcern],
    ) -> Routine:
        existing = await self.repository.get_by_user_and_time(
            user_id, routine.time_of_day
        )
        if existing is not None:
            await self.repository.delete(existing)
            await self.repository.session.flush()

        user_concerns = set(concerns)

        return await self.repository.add(
            Routine(
                user_id=user_id,
                time_of_day=routine.time_of_day,
                items=[
                    RoutineItem(
                        product_id=product.id,
                        targets=sorted(product.targets & user_concerns),
                    )
                    for product in routine.products()
                ],
            )
        )
