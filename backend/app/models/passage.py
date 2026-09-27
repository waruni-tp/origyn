from sqlalchemy import Column, Integer, String, Text, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class Passage(Base):
    __tablename__ = "passages"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=False)
    text = Column(Text, nullable=False)
    order_index = Column(Integer, nullable=False)
    ai_written_percent = Column(Float, nullable=False)
    is_flagged = Column(Boolean, nullable=False, default=False)
    flag_reason = Column(String(255), nullable=True)

    assignment = relationship("Assignment", backref="passages")