from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.repositories.repository import Repository
from app.domain.routine import RoutineTime
from app.models.routine import Routine
from app.models.product import Product
from app.models.routine_item import RoutineItem


class RoutineRepository(Repository[Routine]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Routine)

    async def get_by_user_id(self, user_id: UUID) -> list[Routine]:
        query = (
            select(self.model)
            .where(self.model.user_id == user_id)
            .options(
                selectinload(self.model.items)
                .selectinload(RoutineItem.product)
                .selectinload(Product.brand)
            )
        )
        response = await self.session.execute(query)
        return list(response.scalars().all())

    async def get_by_user_and_time(
        self, user_id: UUID, time_of_day: RoutineTime
    ) -> Routine | None:
        query = select(self.model).where(
            self.model.user_id == user_id,
            self.model.time_of_day == time_of_day,
        )
        response = await self.session.execute(query)
        return response.scalar_one_or_none()
