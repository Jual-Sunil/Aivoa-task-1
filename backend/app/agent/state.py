from typing import Annotated, Any
from langgraph.graph.message import add_messages
from langchain_core.messages import BaseMessage
from typing_extensions import TypedDict


class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]
    form_data: dict[str, Any]          # accumulated form fields extracted so far
    interaction_id: int | None         # set after a successful log or edit
    action_taken: str | None           # "logged", "edited", "searched", "history", "followup"
    logged_by: int | None