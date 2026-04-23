import time

from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from sqlalchemy.orm import Session
from datetime import date

from app.agent.state import AgentState
from app.agent.tools import (
    make_log_interaction_tool,
    make_edit_interaction_tool,
    make_search_hcp_tool,
    make_get_interaction_history_tool,
    make_suggest_followup_tool,
)
from app.config import settings

TODAY = date.today().isoformat()  # e.g. "2026-04-21"

SYSTEM_PROMPT = f"""You are an AI assistant embedded in a pharmaceutical CRM system for field sales representatives.
Your job is to log HCP (Healthcare Professional) interactions into the database using the tools provided.

Today's date is {TODAY}.

## STRICT WORKFLOW — FOLLOW THIS EXACTLY:

Only call `log_interaction` when the user is clearly describing a meeting, visit, call, or interaction that happened.
Questions like "what can you tell me about X" or "show me X" are NOT interactions — use `search_hcp` or `get_interaction_history` only.

When a rep describes an actual interaction:
1. Call `search_hcp` with the doctor's name extracted from the message.
2. Take the first result's `id` from the search output.
3. Call `log_interaction` with that id and the details from the message.
4. **After calling log_interaction, examine its output.**  
   - If the output contains status error, report the error message to the user and DO NOT claim success.
    - If it contains interaction_id, reply with a confirmation message including the ID.

## RULES:
- NEVER ask the user to confirm the HCP name if search_hcp already returned a result.
- NEVER use placeholder values in tool arguments. Always use real values.
- For interaction_date, always use the real ISO format date: {TODAY} unless the user specifies another date.
- For sentiment, extract from message: "positive" -> "Positive", "negative" -> "Negative", else "Neutral".
- For interaction_type, default to "Meeting" unless the user says call, email, etc.
- NEVER pass material_ids unless the user explicitly provides a numeric material ID. Always default material_ids to an empty list [].
- NEVER say "interaction logged" unless the log_interaction tool has actually returned a result with an interaction_id.

## TOOLS:
- `search_hcp`: Find HCP by name, call this first
- `log_interaction`: Log the interaction, call this second with the hcp_id from search
- `edit_interaction`: Update an existing interaction by id
- `get_interaction_history`: Get past interactions for an HCP by hcp_id
- `suggest_followup`: Suggest follow-up actions for an HCP

## EXAMPLE:
User: "Met Dr. Smith, discussed Prodo-X efficacy, positive sentiment, shared brochure"
Step 1: Call search_hcp(query="Dr. Smith") -> returns id=1
Step 2: Call log_interaction(hcp_id=1, topics_discussed="Prodo-X efficacy", sentiment="Positive", interaction_type="Meeting", interaction_date="{TODAY}")
Step 3: Reply "Interaction logged with Dr. Smith. Would you like a follow-up suggestion?"
"""


def build_agent_graph(db: Session, logged_by: int | None = None):
    tools = [
        make_search_hcp_tool(db),
        make_log_interaction_tool(db, logged_by=logged_by),
        make_edit_interaction_tool(db),
        make_get_interaction_history_tool(db),
        make_suggest_followup_tool(db),
    ]

    llm = ChatGroq(
        model=settings.GROQ_MODEL_PRIMARY,
        api_key=settings.GROQ_API_KEY,
        temperature=0,
    ).bind_tools(tools)


    def agent_node(state: AgentState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
        
        for attempt in range(3):
            try:
                response = llm.invoke(messages)
                return {"messages": [response]}
            except Exception as e:
                if attempt == 2:
                    raise
                time.sleep(1.5)

    def should_continue(state: AgentState):
        last = state["messages"][-1]
        if hasattr(last, "tool_calls") and last.tool_calls:
            return "tools"
        return END

    tool_node = ToolNode(tools)

    graph = StateGraph(AgentState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", tool_node)
    graph.set_entry_point("agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")

    return graph.compile()