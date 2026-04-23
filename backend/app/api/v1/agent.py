from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_database
from app.schemas.interaction import AgentChatRequest, AgentChatResponse
from app.services.agent_service import run_agent

router = APIRouter(prefix="/agent", tags=["AI Agent"])


@router.post("/chat", response_model=AgentChatResponse)
async def agent_chat(request: AgentChatRequest, db: Session = Depends(get_database)):
    return await run_agent(request, db)