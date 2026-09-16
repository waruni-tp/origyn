from fastapi import FastAPI, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db

app = FastAPI(
    title="Origyn API",
    description="AI assignment integrity checker backend",
    version="0.1.0",
)


@app.get("/health")
def health_check():
    """Simple endpoint to confirm the API is running."""
    return {"status": "ok"}


@app.get("/health/db")
def health_check_db(db: Session = Depends(get_db)):
    """Confirms the API can actually reach the MySQL database."""
    result = db.execute(text("SELECT 1")).scalar()
    return {"database": "connected", "result": result}