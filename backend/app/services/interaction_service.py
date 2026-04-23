from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.interaction import Interaction, InteractionMaterial, InteractionSample
from app.schemas.interaction import InteractionCreate, InteractionUpdate


def get_interaction(db: Session, interaction_id: int) -> Interaction | None:
    return (
        db.query(Interaction)
        .options(
            joinedload(Interaction.materials).joinedload(InteractionMaterial.material),
            joinedload(Interaction.samples),
            joinedload(Interaction.hcp),
        )
        .filter(Interaction.id == interaction_id)
        .first()
    )


def get_interactions(db: Session, skip: int = 0, limit: int = 100) -> list[Interaction]:
    return (
        db.query(Interaction)
        .options(
            joinedload(Interaction.hcp),
            joinedload(Interaction.materials).joinedload(InteractionMaterial.material),
            joinedload(Interaction.samples),
        )
        .order_by(Interaction.interaction_date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_interactions_by_hcp(db: Session, hcp_id: int) -> list[Interaction]:
    return (
        db.query(Interaction)
        .options(
            joinedload(Interaction.materials).joinedload(InteractionMaterial.material),
            joinedload(Interaction.samples),
        )
        .filter(Interaction.hcp_id == hcp_id)
        .order_by(Interaction.interaction_date.desc())
        .all()
    )


def create_interaction(db: Session, data: InteractionCreate) -> Interaction:
    interaction_data = data.model_dump(exclude={"materials", "samples"})
    interaction = Interaction(**interaction_data)
    db.add(interaction)
    db.flush()  # get ID before adding related records

    for m in data.materials:
        db.add(InteractionMaterial(interaction_id=interaction.id, **m.model_dump()))

    for s in data.samples:
        db.add(InteractionSample(interaction_id=interaction.id, **s.model_dump()))

    db.commit()
    db.refresh(interaction)
    return get_interaction(db, interaction.id)


def update_interaction(db: Session, interaction_id: int, data: InteractionUpdate) -> Interaction | None:
    interaction = db.query(Interaction).options(selectinload(Interaction.hcp)).filter(Interaction.id == interaction_id).first()
    if not interaction:
        return None

    update_data = data.model_dump(exclude_unset=True, exclude_none=True, exclude={"materials", "samples"})
    for field, value in update_data.items():
        setattr(interaction, field, value)

    if data.materials is not None:
        db.query(InteractionMaterial).filter(InteractionMaterial.interaction_id == interaction_id).delete()
        for m in data.materials:
            db.add(InteractionMaterial(interaction_id=interaction_id, **m.model_dump()))

    if data.samples is not None:
        db.query(InteractionSample).filter(InteractionSample.interaction_id == interaction_id).delete()
        for s in data.samples:
            db.add(InteractionSample(interaction_id=interaction_id, **s.model_dump()))

    db.commit()
    return get_interaction(db, interaction_id)


def delete_interaction(db: Session, interaction_id: int) -> bool:
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        return False
    db.delete(interaction)
    db.commit()
    return True