from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Application
from app.schemas import ApplyJob
from app.auth import get_current_user

router = APIRouter()


from app.auth import require_role


@router.get("/job/{job_id}/applications")
def get_applicants(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("HR"))
):

    applications = db.query(Application).filter(
        Application.job_id == job_id
    ).all()

    return {
        "success": True,
        "job_id": job_id,
        "total_applications": len(applications),
        "applications": applications
    }
@router.put("/application/{app_id}/status")
def update_status(
    app_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("HR"))
):

    app = db.query(Application).filter(Application.id == app_id).first()

    if not app:
        return {"error": "Application not found"}

    app.status = status
    db.commit()

    return {"message": "Status updated"}

@router.post("/apply")
def apply_job(
    data: ApplyJob,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    new_application = Application(
        user_id=current_user["user_id"],
        job_id=data.job_id,
        cover_letter=data.cover_letter,
        status="Applied"
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return {
        "success": True,
        "message": "Application submitted successfully",
        "application": {
            "id": new_application.id,
            "job_id": new_application.job_id,
            "status": new_application.status
        }
    }

@router.get("/my-applications")
def my_applications(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    applications = db.query(Application).filter(
        Application.user_id == current_user["user_id"]
    ).all()

    return {
        "success": True,
        "applications": applications
    }