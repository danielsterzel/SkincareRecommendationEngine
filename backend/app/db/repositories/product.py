from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.repositories.repository import Repository
from app.models.product import Product


class ProductRepository(Repository[Product]):
    def __init__(self, session: AsyncSession):
        super().__init__(session, Product)

    async def get_all_with_brand(self) -> list[Product]:
        query = select(self.model).options(selectinload(self.model.brand))
        response = await self.session.execute(query)
        return list(response.scalars().all())
