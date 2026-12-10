
from sqlalchemy import (
    Column,
    Boolean,
    Float,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    Enum,
    JSON,
    func,
)
from sqlalchemy.orm import relationship
import enum

from app.database import Base


class AssignmentType(str, enum.Enum):
    individual = "individual"
    group = "group"


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=True)
    assignment_type = Column(Enum(AssignmentType), nullable=False)
    extracted_text = Column(Text, nullable=False)

    ai_written_percent = Column(Float, nullable=True)
    human_written_percent = Column(Float, nullable=True)
    writing_consistency_percent = Column(Float, nullable=True)

    profile_status = Column(String(50), nullable=True)
    profile_message = Column(String(255), nullable=True)

    is_writing_sample = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="0",
    )

    collaborators = Column(JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", backref="assignments")
