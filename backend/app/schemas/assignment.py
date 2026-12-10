
from datetime import datetime

from pydantic import BaseModel, Field

from app.models.assignment import AssignmentType
from app.schemas.passage import PassageResponse


class AssignmentResponse(BaseModel):
    id: int
    title: str | None
    assignment_type: AssignmentType
    extracted_text: str
    ai_written_percent: float | None
    human_written_percent: float | None
    writing_consistency_percent: float | None
    profile_status: str | None
    profile_message: str | None
    is_writing_sample: bool
    collaborators: list[str] | None = None
    passages: list[PassageResponse] = Field(default_factory=list)
    created_at: datetime

    class Config:
        from_attributes = True


class WritingSampleSelection(BaseModel):
    is_writing_sample: bool


class AssignmentSummary(BaseModel):
    id: int
    title: str | None
    assignment_type: AssignmentType
    created_at: datetime
    word_count: int
    is_writing_sample: bool
    writing_sample_eligible: bool
    eligibility_message: str

    class Config:
        from_attributes = True
