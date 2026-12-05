from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, get_args
from uuid import UUID

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.domain.product_types import ProductCategory

if TYPE_CHECKING:
    from app.models.brand import Brand


class Product(Base):

    __tablename__ = "products"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), nullable=False, primary_key=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    brand_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("brands.id", ondelete="CASCADE"),
        nullable=False,
    )
    category: Mapped[ProductCategory] = mapped_column(
        Enum(
            *get_args(ProductCategory),
            name="product_category",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    sub_category: Mapped[str | None] = mapped_column(String(100), nullable=True)

    ingredients: Mapped[list[str] | None] = mapped_column(
        ARRAY(String), nullable=True
    )
    actives: Mapped[dict[str, float | None]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default="{}"
    )
    targets: Mapped[list[str]] = mapped_column(
        ARRAY(String), nullable=False, default=list, server_default="{}"
    )
    suited_for: Mapped[list[str]] = mapped_column(
        ARRAY(String), nullable=False, default=list, server_default="{}"
    )
    for_sensitive_skin: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="false"
    )
    application_area: Mapped[list[str]] = mapped_column(
        ARRAY(String), nullable=False, default=list, server_default="{}"
    )

    size_ml: Mapped[float | None] = mapped_column(Float, nullable=True)
    price_eur: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    source_url: Mapped[str] = mapped_column(Text, nullable=False)
    last_verified: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    is_sponsored: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="false"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    brand: Mapped["Brand"] = relationship(back_populates="products")
