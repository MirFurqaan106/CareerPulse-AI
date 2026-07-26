from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Resume, CareerInsight, ActivityLog, User
from ..schemas import CareerInsightsOut
from ..auth import get_current_user
from ..gemini_service import recommend_career_insights

router = APIRouter(prefix="/career", tags=["career"])


@router.get("/insights/{resume_id}", response_model=CareerInsightsOut)
def get_resume_career_insights(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify resume
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Perform AI career roadmap generation
    insights_data = recommend_career_insights(resume.extracted_text)

    # Save to database
    db_insights = CareerInsight(
        user_id=current_user.id,
        resume_id=resume.id,
        insights=insights_data
    )
    
    # Check if there is an existing career insight for this resume
    existing = db.query(CareerInsight).filter(CareerInsight.resume_id == resume.id).first()
    if existing:
        db.delete(existing)
        
    db.add(db_insights)
    db.commit()
    db.refresh(db_insights)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="career_insights",
        description=f"Generated career insights for resume: {resume.filename}"
    )
    db.add(log)
    db.commit()

    return db_insights
