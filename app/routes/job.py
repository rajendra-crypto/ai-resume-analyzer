from fastapi import APIRouter
from app.services.matcher import match_resume

router = APIRouter()

@router.post("/match")
def match(resume_text: str, job_description: str):
    score = match_resume(resume_text, job_description)
    return {"ATS_score": score}
