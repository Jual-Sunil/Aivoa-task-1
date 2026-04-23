import json
from datetime import datetime
from langchain_core.tools import tool
from sqlalchemy.orm import Session

from app.models.material import Material
from app.services.interaction_service import create_interaction
from app.schemas.interaction import InteractionCreate
from app.schemas.material import InteractionMaterialCreate
from app.models.material import Material


def make_log_interaction_tool(db: Session, logged_by: int | None = None):
    @tool
    def log_interaction(
        hcp_id: int,
        interaction_type: str = "Meeting",
        interaction_date: str = "",
        topics_discussed: str = "",
        sentiment: str = "Neutral",
        attendees: str = "",
        outcomes: str = "",
        follow_up_actions: str = "",
        material_ids: list[int] = [],
        raw_chat_input: str = "",
    ) -> str:
        """
        Logs a new HCP interaction to the database.
        Use this tool after search_hcp has returned an hcp_id.
        interaction_date must be a real ISO date string like 2026-04-21, not a placeholder.
        Returns the created interaction ID and a success message.
        """


        try:
            date_obj = None
            if interaction_date and not interaction_date.startswith("<"):
                try:
                    date_obj = datetime.fromisoformat(interaction_date)
                except ValueError:
                    pass
            if date_obj is None:
                date_obj = datetime.now()

            valid_material_ids = []
            if material_ids:
                existing = db.query(Material.id).filter(Material.id.in_(material_ids)).all()
                existing_ids = {row.id for row in existing}
                valid_material_ids = [mid for mid in material_ids if mid in existing_ids]

            materials = [InteractionMaterialCreate(material_id=mid) for mid in valid_material_ids]

            payload = InteractionCreate(
                hcp_id=hcp_id,
                interaction_type=interaction_type,
                interaction_date=date_obj,
                topics_discussed=topics_discussed,
                sentiment=sentiment,
                attendees=attendees,
                outcomes=outcomes,
                follow_up_actions=follow_up_actions,
                materials=materials,
                raw_chat_input=raw_chat_input,
                logged_by=logged_by,
            )

            interaction = create_interaction(db, payload)

            return json.dumps({
                "interaction_id": interaction.id,
                "status": "logged",
                "hcp_id": hcp_id,
                "message": f"Interaction successfully logged with ID {interaction.id}."
            })

        except Exception as e:
            db.rollback()
            return json.dumps({"status": "error", "message": str(e)})

    return log_interaction