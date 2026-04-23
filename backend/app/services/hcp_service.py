from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.hcp import HCP
from app.schemas.hcp import HCPCreate, HCPUpdate


def get_hcp(db: Session, hcp_id: int) -> HCP | None:
    return db.query(HCP).filter(HCP.id == hcp_id).first()


def get_hcps(db: Session, skip: int = 0, limit: int = 100) -> list[HCP]:
    return db.query(HCP).offset(skip).limit(limit).all()


def search_hcps(db: Session, query: str) -> list[HCP]:
    pattern = f"%{query}%"
    return (
        db.query(HCP)
        .filter(
            or_(
                HCP.name.ilike(pattern),
                HCP.specialty.ilike(pattern),
                HCP.institution.ilike(pattern),
            )
        )
        .limit(20)
        .all()
    )


def create_hcp(db: Session, data: HCPCreate) -> HCP:
    hcp = HCP(**data.model_dump())
    db.add(hcp)
    db.commit()
    db.refresh(hcp)
    return hcp


def update_hcp(db: Session, hcp_id: int, data: HCPUpdate) -> HCP | None:
    hcp = get_hcp(db, hcp_id)
    if not hcp:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(hcp, field, value)
    db.commit()
    db.refresh(hcp)
    return hcp


def delete_hcp(db: Session, hcp_id: int) -> bool:
    hcp = get_hcp(db, hcp_id)
    if not hcp:
        return False
    db.delete(hcp)
    db.commit()
    return True