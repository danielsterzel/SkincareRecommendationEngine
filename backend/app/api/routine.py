from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_verified_user
from app.db.dependency import get_db
from app.db.services.routine import RoutineDbService
from app.domain.how_to_use import HOW_TO_USE
from app.domain.routine_rules import CATEGORY_ORDER
from app.models.routine import Routine
from app.models.user import User
from app.schemas.routine import RoutinesRead, RoutineStepRead

router = APIRouter(prefix="/routines", tags=["routines"])


def to_steps(routine: Routine | None) -> list[RoutineStepRead]:
    if routine is None:
        return []

    items = sorted(
        routine.items,
        key=lambda item: CATEGORY_ORDER.index(item.product.category),
    )

    return [
        RoutineStepRead(
            id=item.product.id,
            brand=item.product.brand.brand_name,
            product_name=item.product.name,
            category=item.product.category,
            how_to_use=HOW_TO_USE[item.product.category],
            helps_with=item.targets,
        )
        for item in items
    ]


@router.get("/me", response_model=RoutinesRead)
async def get_routines(
    user: Annotated[User, Depends(get_verified_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RoutinesRead:
    routines = await RoutineDbService(db).get_by_user_id(user.id)
    by_time = {r.time_of_day: r for r in routines}

    return RoutinesRead(
        morning=to_steps(by_time.get("morning")),
        night=to_steps(by_time.get("night")),
    )
