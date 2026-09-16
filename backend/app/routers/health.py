from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db

router = APIRouter(prefix="/health", tags=["health"])


@router.get("")
def health_check():
    """Simple endpoint to confirm the API is running."""
    return {"status": "ok"}


@router.get("/db")
def health_check_db(db: Session = Depends(get_db)):
    """Confirms the API can actually reach the MySQL database."""
    result = db.execute(text("SELECT 1")).scalar()
    return {"database": "connected", "result": result}