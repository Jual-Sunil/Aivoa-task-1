from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.deps import get_database
from app.schemas.hcp import HCPCreate, HCPRead, HCPUpdate
from app.services import hcp_service

router = APIRouter(prefix="/hcps", tags=["HCPs"])


@router.get("/", response_model=list[HCPRead])
def list_hcps(skip: int = 0, limit: int = 100, db: Session = Depends(get_database)):
    return hcp_service.get_hcps(db, skip, limit)


@router.get("/search", response_model=list[HCPRead])
def search_hcps(q: str = Query(..., min_length=1), db: Session = Depends(get_database)):
    return hcp_service.search_hcps(db, q)


@router.get("/{hcp_id}", response_model=HCPRead)
def get_hcp(hcp_id: int, db: Session = Depends(get_database)):
    hcp = hcp_service.get_hcp(db, hcp_id)
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.post("/", response_model=HCPRead, status_code=201)
def create_hcp(data: HCPCreate, db: Session = Depends(get_database)):
    return hcp_service.create_hcp(db, data)


@router.patch("/{hcp_id}", response_model=HCPRead)
def update_hcp(hcp_id: int, data: HCPUpdate, db: Session = Depends(get_database)):
    hcp = hcp_service.update_hcp(db, hcp_id, data)
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.delete("/{hcp_id}", status_code=204)
def delete_hcp(hcp_id: int, db: Session = Depends(get_database)):
    if not hcp_service.delete_hcp(db, hcp_id):
        raise HTTPException(status_code=404, detail="HCP not found")