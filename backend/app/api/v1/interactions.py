from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_database
from app.schemas.interaction import InteractionCreate, InteractionRead, InteractionUpdate
from app.services import interaction_service

router = APIRouter(prefix="/interactions", tags=["Interactions"])


@router.get("/", response_model=list[InteractionRead])
def list_interactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_database)):
    return interaction_service.get_interactions(db, skip, limit)


@router.get("/hcp/{hcp_id}", response_model=list[InteractionRead])
def get_hcp_interactions(hcp_id: int, db: Session = Depends(get_database)):
    return interaction_service.get_interactions_by_hcp(db, hcp_id)


@router.get("/{interaction_id}", response_model=InteractionRead)
def get_interaction(interaction_id: int, db: Session = Depends(get_database)):
    interaction = interaction_service.get_interaction(db, interaction_id)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.post("/", response_model=InteractionRead, status_code=201)
def create_interaction(data: InteractionCreate, db: Session = Depends(get_database)):
    return interaction_service.create_interaction(db, data)


@router.patch("/{interaction_id}", response_model=InteractionRead)
def update_interaction(interaction_id: int, data: InteractionUpdate, db: Session = Depends(get_database)):
    interaction = interaction_service.update_interaction(db, interaction_id, data)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.delete("/{interaction_id}", status_code=204)
def delete_interaction(interaction_id: int, db: Session = Depends(get_database)):
    if not interaction_service.delete_interaction(db, interaction_id):
        raise HTTPException(status_code=404, detail="Interaction not found")