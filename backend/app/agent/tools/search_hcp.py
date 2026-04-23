import json
import re
from langchain_core.tools import tool
from sqlalchemy.orm import Session
from app.services.hcp_service import search_hcps

def make_search_hcp_tool(db: Session):
    @tool
    def search_hcp(query: str) -> str:
        """
        Searches for Healthcare Professionals (HCPs) by name, specialty, or institution.
        Use this tool when the user mentions a doctor's name or asks to find an HCP.
        Returns a list of matching HCPs with their IDs for use in other tools.
        """

        # First, try the original query
        results = search_hcps(db, query)
        
        if not results:
            normalized_query = re.sub(r'[^\w\s]', '', query)
            normalized_query = re.sub(r'\s+', ' ', normalized_query).strip()
            if normalized_query != query:
                results = search_hcps(db, normalized_query)

        if not results:
            return json.dumps({"results": [], "message": "No HCPs found matching that query."})
        
        return json.dumps({
            "results": [
                {"id": h.id, "name": h.name, "specialty": h.specialty, "institution": h.institution}
                for h in results
            ]
        })

    return search_hcp