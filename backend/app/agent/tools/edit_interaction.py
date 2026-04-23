import json
from datetime import datetime
from langchain_core.tools import tool
from sqlalchemy.orm import Session

from app.services.interaction_service import update_interaction
from app.schemas.interaction import InteractionUpdate

def make_edit_interaction_tool(db: Session):
    @tool
    def edit_interaction(
        interaction_id: int,
        topics_discussed: str | None = None,
        sentiment: str | None = None,
        outcomes: str | None = None,
        follow_up_actions: str | None = None,
        interaction_type: str | None = None,
        interaction_date: str | None = None,
        attendees: str | None = None,
    ) -> str:
        """
        Edits an existing HCP interaction record by interaction_id.
        Only provide the fields that need to be changed; omit the rest.
        Use when the user says they want to update, correct, or modify a logged interaction.
        Returns the updated interaction data.
        """

        date_obj = None
        if interaction_date:
            try:
                date_obj = datetime.fromisoformat(interaction_date)
            except ValueError:
                pass

        payload = InteractionUpdate(
            topics_discussed=topics_discussed,
            sentiment=sentiment,
            outcomes=outcomes,
            follow_up_actions=follow_up_actions,
            interaction_type=interaction_type,
            interaction_date=date_obj,
            attendees=attendees,
        )
        updated = update_interaction(db, interaction_id, payload)
        if not updated:
            return json.dumps({"error": f"Interaction {interaction_id} not found"})
        return json.dumps({"interaction_id": updated.id, "status": "updated"})

    return edit_interaction