from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Job
from app.schemas import JobCreate, JobResponse
from app.auth import require_role

router = APIRouter()


# -------------------------
# CREATE JOB (HR ONLY)
# -------------------------
@router.post("/jobs", response_model=JobResponse)
def create_job(
    job: JobCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("HR"))
):

    new_job = Job(
        title=job.title,
        description=job.description,
        skills=job.skills,
        created_by=current_user["user_id"]   # IMPORTANT FIX (user.id)
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return new_job


# -------------------------
# GET ALL JOBS
# -------------------------
@router.get("/jobs", response_model=List[JobResponse])
def get_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).all()
    return jobs