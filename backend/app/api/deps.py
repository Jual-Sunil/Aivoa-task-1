from sqlalchemy.orm import Session
from fastapi import Depends
from app.database import get_db

# Re-export for use in route files
def get_database(db: Session = Depends(get_db)) -> Session:
    return db