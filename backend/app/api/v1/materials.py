from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_database
from app.schemas.material import MaterialCreate, MaterialRead
from app.services import material_service

router = APIRouter(prefix="/materials", tags=["Materials"])


@router.get("/", response_model=list[MaterialRead])
def list_materials(skip: int = 0, limit: int = 100, db: Session = Depends(get_database)):
    return material_service.get_materials(db, skip, limit)


@router.get("/search", response_model=list[MaterialRead])
def search_materials(q: str = Query(..., min_length=1), db: Session = Depends(get_database)):
    return material_service.search_materials(db, q)


@router.post("/", response_model=MaterialRead, status_code=201)
def create_material(data: MaterialCreate, db: Session = Depends(get_database)):
    return material_service.create_material(db, data)