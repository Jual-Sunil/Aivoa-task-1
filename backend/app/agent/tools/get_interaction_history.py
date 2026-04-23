import json
from langchain_core.tools import tool
from sqlalchemy.orm import Session


def make_get_interaction_history_tool(db: Session):
    @tool
    def get_interaction_history(hcp_id: int) -> str:
        """
        Retrieves the full interaction history for a specific HCP by their ID.
        Use this tool when the user wants a summary of past meetings, calls, or visits with a doctor.
        Returns recent interactions including topics, sentiment, and outcomes.
        """
        from app.services.interaction_service import get_interactions_by_hcp

        interactions = get_interactions_by_hcp(db, hcp_id)
        if not interactions:
            return json.dumps({"results": [], "message": "No past interactions found for this HCP."})
        return json.dumps({
            "results": [
                {
                    "id": i.id,
                    "date": i.interaction_date.isoformat(),
                    "type": i.interaction_type,
                    "topics": i.topics_discussed,
                    "sentiment": i.sentiment,
                    "outcomes": i.outcomes,
                    "follow_up_actions": i.follow_up_actions,
                }
                for i in interactions[:10]  # last 10
            ]
        })

    return get_interaction_history