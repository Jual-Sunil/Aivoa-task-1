from datetime import datetime
from pydantic import BaseModel
from typing import Optional
from app.schemas.material import InteractionMaterialCreate, InteractionSampleCreate, MaterialRead


class InteractionBase(BaseModel):
    hcp_id: int
    
    interaction_type: str = "Meeting"
    interaction_date: datetime
    attendees: str | None = None
    topics_discussed: str | None = None
    sentiment: str = "Neutral"
    outcomes: str | None = None
    follow_up_actions: str | None = None


class InteractionCreate(InteractionBase):
    materials: list[InteractionMaterialCreate] = []
    samples: list[InteractionSampleCreate] = []
    raw_chat_input: str | None = None
    logged_by: int | None = None


class InteractionUpdate(BaseModel):
    hcp_name: Optional[str] = None
    interaction_type: str | None = None
    interaction_date: datetime | None = None
    attendees: str | None = None
    topics_discussed: str | None = None
    sentiment: str | None = None
    outcomes: str | None = None
    follow_up_actions: str | None = None
    materials: list[InteractionMaterialCreate] | None = None
    samples: list[InteractionSampleCreate] | None = None


class InteractionSampleRead(BaseModel):
    id: int
    product_name: str
    quantity: int
    lot_number: str | None

    class Config:
        from_attributes = True


class InteractionMaterialRead(BaseModel):
    id: int
    quantity: int
    material: MaterialRead

    class Config:
        from_attributes = True


class InteractionRead(InteractionBase):
    id: int
    logged_by: int | None
    raw_chat_input: str | None
    created_at: datetime
    updated_at: datetime
    materials: list[InteractionMaterialRead] = []
    samples: list[InteractionSampleRead] = []
    hcp_name: str | None = None

    class Config:
        from_attributes = True


# Chat / Agent schemas
class AgentChatRequest(BaseModel):
    message: str
    conversation_history: list[dict] = []
    logged_by: int | None = None


class AgentChatResponse(BaseModel):
    reply: str
    form_data: dict | None = None
    interaction_id: int | None = None
    action_taken: str | None = None