from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from ..database import get_db
from ..models import Resume, ResumeAnalysis, InterviewSession, CoverLetter, Email, ActivityLog, User
from ..schemas import HistoryOut
from ..auth import get_current_user

router = APIRouter(prefix="/history", tags=["history"])


@router.get("", response_model=HistoryOut)
@router.get("/", response_model=HistoryOut)
def get_user_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch all data items linked to this user
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.created_at.desc()).all()
    analyses = db.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == current_user.id).order_by(ResumeAnalysis.created_at.desc()).all()
    interviews = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).order_by(InterviewSession.created_at.desc()).all()
    cover_letters = db.query(CoverLetter).filter(CoverLetter.user_id == current_user.id).order_by(CoverLetter.created_at.desc()).all()
    emails = db.query(Email).filter(Email.user_id == current_user.id).order_by(Email.created_at.desc()).all()
    activities = db.query(ActivityLog).filter(ActivityLog.user_id == current_user.id).order_by(ActivityLog.created_at.desc()).limit(100).all()

    return {
        "resumes": resumes,
        "analyses": analyses,
        "interviews": interviews,
        "cover_letters": cover_letters,
        "emails": emails,
        "activities": activities
    }


@router.delete("/{item_type}/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history_item(
    item_type: str,
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Determine the model based on item_type
    if item_type == "resume":
        item = db.query(Resume).filter(Resume.id == id, Resume.user_id == current_user.id).first()
    elif item_type == "analysis":
        item = db.query(ResumeAnalysis).filter(ResumeAnalysis.id == id, ResumeAnalysis.user_id == current_user.id).first()
    elif item_type == "interview":
        item = db.query(InterviewSession).filter(InterviewSession.id == id, InterviewSession.user_id == current_user.id).first()
    elif item_type == "cover_letter":
        item = db.query(CoverLetter).filter(CoverLetter.id == id, CoverLetter.user_id == current_user.id).first()
    elif item_type == "email":
        item = db.query(Email).filter(Email.id == id, Email.user_id == current_user.id).first()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid history item type: {item_type}"
        )

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item of type {item_type} with ID {id} not found."
        )

    # Log deletion activity
    description = f"Deleted history item: {item_type} (ID: {id})"
    if hasattr(item, "filename"):
        description = f"Deleted resume history: {item.filename}"
    elif hasattr(item, "job_role"):
        description = f"Deleted cover letter: {item.job_role} for {item.company_name}"
        
    db.delete(item)
    db.commit()

    # Create activity log
    log = ActivityLog(
        user_id=current_user.id,
        action_type="delete_history",
        description=description
    )
    db.add(log)
    db.commit()

    return None
