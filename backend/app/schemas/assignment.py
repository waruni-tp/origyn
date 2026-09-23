from pydantic import BaseModel
from datetime import datetime
from app.models.assignment import AssignmentType


class AssignmentResponse(BaseModel):
    id: int
    title: str | None
    assignment_type: AssignmentType
    extracted_text: str
    created_at: datetime

    class Config:
        from_attributes = True