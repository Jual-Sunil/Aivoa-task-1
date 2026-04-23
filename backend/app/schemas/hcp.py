from datetime import datetime
from pydantic import BaseModel


class HCPBase(BaseModel):
    name: str
    specialty: str | None = None
    institution: str | None = None
    email: str | None = None
    phone: str | None = None
    territory: str | None = None
    notes: str | None = None


class HCPCreate(HCPBase):
    pass


class HCPUpdate(BaseModel):
    name: str | None = None
    specialty: str | None = None
    institution: str | None = None
    email: str | None = None
    phone: str | None = None
    territory: str | None = None
    notes: str | None = None


class HCPRead(HCPBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True