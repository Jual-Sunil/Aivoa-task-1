from datetime import datetime
from pydantic import BaseModel


class MaterialBase(BaseModel):
    name: str
    type: str
    product: str | None = None


class MaterialCreate(MaterialBase):
    pass


class MaterialRead(MaterialBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class InteractionMaterialCreate(BaseModel):
    material_id: int
    quantity: int = 1


class InteractionSampleCreate(BaseModel):
    product_name: str
    quantity: int = 1
    lot_number: str | None = None