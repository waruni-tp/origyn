from pydantic import BaseModel


class PassageResponse(BaseModel):
    id: int
    text: str
    order_index: int
    ai_written_percent: float
    is_flagged: bool
    flag_reason: str | None

    class Config:
        from_attributes = True