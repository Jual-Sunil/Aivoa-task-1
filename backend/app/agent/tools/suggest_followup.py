import json
from langchain_core.tools import tool
from sqlalchemy.orm import Session

from app.services.interaction_service import get_interactions_by_hcp
from app.services.hcp_service import get_hcp

def make_suggest_followup_tool(db: Session):
    @tool
    def suggest_followup(hcp_id: int, last_interaction_summary: str) -> str:
        """
        Suggests intelligent follow-up actions for a sales rep after an HCP interaction.
        Uses the last interaction summary and HCP history to recommend next steps such as
        scheduling a meeting, sending a brochure, escalating to a KAM, or submitting a sample request.
        Returns a list of recommended follow-up actions with reasoning.
        """

        hcp = get_hcp(db, hcp_id)
        interactions = get_interactions_by_hcp(db, hcp_id)
        sentiments = [i.sentiment for i in interactions[-5:]] if interactions else []

        negative_count = sentiments.count("Negative")
        positive_count = sentiments.count("Positive")

        suggestions = []
        if positive_count >= 2:
            suggestions.append("Schedule a product deep-dive session — HCP shows positive engagement.")
        if negative_count >= 1:
            suggestions.append("Flag for manager review — recent negative sentiment detected.")
        if not interactions:
            suggestions.append("This is a new HCP — consider sending an introductory brochure.")
        suggestions.append("Log a follow-up call within 7 days to maintain engagement cadence.")

        return json.dumps({
            "hcp_name": hcp.name if hcp else "Unknown",
            "suggestions": suggestions,
            "based_on_interactions": len(interactions),
        })

    return suggest_followup