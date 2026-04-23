from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
from app.database import Base

if TYPE_CHECKING:
    from .hcp import HCP
    from .user import User
    from .material import Material

class Interaction(Base):
    __tablename__ = "interactions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    hcp_id: Mapped[int] = mapped_column(ForeignKey("hcps.id"), nullable=False, index=True)
    logged_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    interaction_type: Mapped[str] = mapped_column(String(100), default="Meeting")
    interaction_date: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    attendees: Mapped[str | None] = mapped_column(Text)  # comma-separated or JSON string
    topics_discussed: Mapped[str | None] = mapped_column(Text)
    sentiment: Mapped[str] = mapped_column(String(50), default="Neutral")  # Positive, Neutral, Negative
    outcomes: Mapped[str | None] = mapped_column(Text)
    follow_up_actions: Mapped[str | None] = mapped_column(Text)
    raw_chat_input: Mapped[str | None] = mapped_column(Text)  # original natural language input
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    hcp: Mapped["HCP"] = relationship("HCP", back_populates="interactions")
    logged_by_user: Mapped["User"] = relationship("User", back_populates="interactions")
    materials: Mapped[list["InteractionMaterial"]] = relationship(
        "InteractionMaterial", back_populates="interaction", cascade="all, delete-orphan"
    )
    samples: Mapped[list["InteractionSample"]] = relationship(
        "InteractionSample", back_populates="interaction", cascade="all, delete-orphan"
    )

    @property
    def hcp_name(self) -> str | None:
        return self.hcp.name if self.hcp else None


class InteractionMaterial(Base):
    __tablename__ = "interaction_materials"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    interaction_id: Mapped[int] = mapped_column(ForeignKey("interactions.id"), nullable=False)
    material_id: Mapped[int] = mapped_column(ForeignKey("materials.id"), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, default=1)

    interaction: Mapped["Interaction"] = relationship("Interaction", back_populates="materials")
    material: Mapped["Material"] = relationship("Material", back_populates="interaction_materials")


class InteractionSample(Base):
    __tablename__ = "interaction_samples"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    interaction_id: Mapped[int] = mapped_column(ForeignKey("interactions.id"), nullable=False)
    product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    lot_number: Mapped[str | None] = mapped_column(String(100))

    interaction: Mapped["Interaction"] = relationship("Interaction", back_populates="samples")