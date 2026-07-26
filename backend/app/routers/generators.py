from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Resume, CoverLetter, Email, ActivityLog, User
from ..schemas import CoverLetterIn, CoverLetterOut, EmailIn, EmailOut
from ..auth import get_current_user
from ..gemini_service import generate_cover_letter, generate_email

router = APIRouter(prefix="/generators", tags=["generators"])


@router.post("/cover-letter", response_model=CoverLetterOut)
def generate_user_cover_letter(
    letter_in: CoverLetterIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify resume
    resume = db.query(Resume).filter(Resume.id == letter_in.resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Generate content using AI service
    content = generate_cover_letter(
        resume.extracted_text,
        letter_in.company_name,
        letter_in.job_role,
        letter_in.job_description or "",
        letter_in.tone
    )

    # Store cover letter in DB
    db_letter = CoverLetter(
        user_id=current_user.id,
        resume_id=letter_in.resume_id,
        company_name=letter_in.company_name,
        job_role=letter_in.job_role,
        tone=letter_in.tone,
        content=content
    )
    db.add(db_letter)
    db.commit()
    db.refresh(db_letter)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="cover_letter",
        description=f"Generated cover letter for {letter_in.job_role} at {letter_in.company_name}"
    )
    db.add(log)
    db.commit()

    return db_letter


@router.post("/email", response_model=EmailOut)
def generate_user_email(
    email_in: EmailIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Generate content using AI service
    content = generate_email(
        email_in.email_type,
        email_in.company_name,
        email_in.job_role,
        email_in.details or ""
    )

    # Store email template in DB
    db_email = Email(
        user_id=current_user.id,
        email_type=email_in.email_type,
        content=content
    )
    db.add(db_email)
    db.commit()
    db.refresh(db_email)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="email_generation",
        description=f"Generated {email_in.email_type} email for {email_in.job_role} at {email_in.company_name}"
    )
    db.add(log)
    db.commit()

    return db_email
