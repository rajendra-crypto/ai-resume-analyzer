from sqlalchemy import Column, Integer, Text, Float, ForeignKey
from app.database import Base

class MatchResult(Base):
    __tablename__ = "match_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    resume_text = Column(Text)
    job_description = Column(Text)
    ats_score = Column(Float)
    skills = Column(Text)
