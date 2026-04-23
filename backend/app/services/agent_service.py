import json
import asyncio
from functools import partial
from langchain_core.messages import HumanMessage, AIMessage
from sqlalchemy.orm import Session

from app.agent.graph import build_agent_graph
from app.agent.state import AgentState
from app.schemas.interaction import AgentChatRequest, AgentChatResponse


async def run_agent(request: AgentChatRequest, db: Session) -> AgentChatResponse:
    graph = build_agent_graph(db, logged_by=request.logged_by)

    history = []
    for msg in request.conversation_history:
        if msg.get("role") == "user":
            history.append(HumanMessage(content=msg["content"]))
        elif msg.get("role") == "assistant":
            history.append(AIMessage(content=msg["content"]))

    history.append(HumanMessage(content=request.message))

    initial_state: AgentState = {
        "messages": history,
        "form_data": {},
        "interaction_id": None,
        "action_taken": None,
        "logged_by": request.logged_by,
    }

    # Use synchronous invoke wrapped in a thread so we don't block the event loop
    # AND avoid the async/sync mismatch that causes tool calls to silently fail.


    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(
        None,
        partial(graph.invoke, initial_state)
    )

    last_message = result["messages"][-1]
    reply_text = last_message.content if hasattr(last_message, "content") else str(last_message)

    # Extract interaction_id and action from tool result messages
    interaction_id = None
    action_taken = None

    for msg in result["messages"]:
        # Tool result messages have content as string or list
        content = getattr(msg, "content", None)
        if content and isinstance(content, str):
            try:
                parsed = json.loads(content)
                if isinstance(parsed, dict) and "interaction_id" in parsed:
                    interaction_id = parsed["interaction_id"]
                    action_taken = parsed.get("status", "logged")
            except (json.JSONDecodeError, TypeError):
                pass

    return AgentChatResponse(
        reply=reply_text,
        form_data=None,
        interaction_id=interaction_id,
        action_taken=action_taken,
    )