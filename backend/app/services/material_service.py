from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.material import Material
from app.schemas.material import MaterialCreate


def get_materials(db: Session, skip: int = 0, limit: int = 100) -> list[Material]:
    return db.query(Material).offset(skip).limit(limit).all()


def search_materials(db: Session, query: str) -> list[Material]:
    pattern = f"%{query}%"
    return (
        db.query(Material)
        .filter(or_(Material.name.ilike(pattern), Material.type.ilike(pattern), Material.product.ilike(pattern)))
        .limit(20)
        .all()
    )


def create_material(db: Session, data: MaterialCreate) -> Material:
    material = Material(**data.model_dump())
    db.add(material)
    db.commit()
    db.refresh(material)
    return material