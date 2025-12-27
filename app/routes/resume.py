from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.services.resume_parser import parse_resume
from app.services.skill_extractor import extract_skills
from app.services.ai_matcher import ai_match_resume

from app.models.match_result import MatchResult
from app.models.user import User
from app.dependencies import get_current_user

router = APIRouter()


# -------------------- DB DEPENDENCY --------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------- UPLOAD + MATCH (JWT PROTECTED) --------------------
@router.post("/upload-and-match")
async def upload_and_match(
    file: UploadFile = File(...),
    job_description: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1️⃣ Parse resume
    resume_text = parse_resume(file)
    if not resume_text:
        raise HTTPException(status_code=400, detail="Resume parsing failed")

    # 2️⃣ Extract skills
    skills = extract_skills(resume_text)

    # 3️⃣ AI ATS match
    ats_score = ai_match_resume(resume_text, job_description)

    # 4️⃣ Save to DB (USER-WISE)
    record = MatchResult(
        user_id=current_user.id,
        resume_text=resume_text,
        job_description=job_description,
        ats_score=ats_score,
        skills=", ".join(skills),
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    # 5️⃣ Response
    return {
        "match_id": record.id,
        "ATS_score": ats_score,
        "skills_found": skills,
        "resume_preview": resume_text[:800],
    }


# -------------------- USER HISTORY (JWT PROTECTED) --------------------
@router.get("/history")
def get_match_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(MatchResult)
        .filter(MatchResult.user_id == current_user.id)
        .order_by(MatchResult.id.desc())
        .all()
    )

    return [
        {
            "id": r.id,
            "ats_score": r.ats_score,
            "skills": r.skills,
            "job_description": r.job_description[:200],
        }
        for r in records
    ]
