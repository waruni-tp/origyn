from pydantic import BaseModel
from datetime import datetime
from app.models.assignment import AssignmentType
from app.schemas.passage import PassageResponse


class AssignmentResponse(BaseModel):
    id: int
    title: str | None
    assignment_type: AssignmentType
    extracted_text: str
    ai_written_percent: float | None
    human_written_percent: float | None
    passages: list[PassageResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True