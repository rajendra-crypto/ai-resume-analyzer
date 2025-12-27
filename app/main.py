from fastapi import FastAPI
from app.database import Base, engine

# import models ONLY for table creation
from app.models import user, job, match_result

# import ROUTES correctly
from app.routes import auth, resume, job as job_routes
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Resume Analyzer")

app.include_router(auth.router, prefix="/api/auth")
app.include_router(resume.router, prefix="/api/resume")
app.include_router(job_routes.router, prefix="/api/job")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AI Resume Analyzer Backend Running"}
