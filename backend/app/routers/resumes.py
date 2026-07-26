import os
import shutil
import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from ..database import get_db
from ..models import Resume, ResumeAnalysis, JobDescription, ATSReport, ActivityLog, User
from ..schemas import ResumeOut, ResumeAnalysisOut, ATSReportOut, JobDescriptionOut, TailorResumeRequest, TailoredResumeOut
from ..auth import get_current_user
from ..parsers import extract_text_from_file
from ..gemini_service import analyze_resume_text, calculate_ats_report, generate_tailored_resume

router = APIRouter(prefix="/resumes", tags=["resumes"])

UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=ResumeOut)
def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify file extension
    ext = file.filename.split(".")[-1].lower()
    if ext not in ["pdf", "docx", "doc", "txt"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload PDF, DOCX, or TXT."
        )

    try:
        # Read contents
        contents = file.file.read()
        extracted_text = extract_text_from_file(contents, file.filename)
        
        if not extracted_text.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Resume appears to be empty or could not be parsed."
            )

        # Save file to upload directory
        file_path = os.path.join(UPLOAD_DIR, f"{current_user.id}_{int(datetime.utcnow().timestamp())}_{file.filename}")
        with open(file_path, "wb") as f:
            f.write(contents)

        # Create database entry
        resume = Resume(
            user_id=current_user.id,
            filename=file.filename,
            file_path=file_path,
            extracted_text=extracted_text
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

        # Log activity
        log = ActivityLog(
            user_id=current_user.id,
            action_type="upload_resume",
            description=f"Uploaded resume: {file.filename}"
        )
        db.add(log)
        db.commit()

        return resume

    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process file: {str(e)}"
        )


@router.get("", response_model=List[ResumeOut])
@router.get("/", response_model=List[ResumeOut])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.created_at.desc()).all()


@router.get("/{id}", response_model=ResumeOut)
def get_resume(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.id == id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    return resume


@router.post("/{id}/analyze", response_model=ResumeAnalysisOut)
def analyze_resume(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.id == id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Perform analysis
    analysis_data = analyze_resume_text(resume.extracted_text)
    
    # Store in database
    analysis = ResumeAnalysis(
        resume_id=resume.id,
        user_id=current_user.id,
        score=analysis_data.get("score", 70),
        suggestions=json_str if (json_str := json.dumps(analysis_data.get("grammar", []))) else "",
        detailed_analysis=analysis_data
    )
    
    # Check if there is an existing analysis for this resume
    existing = db.query(ResumeAnalysis).filter(ResumeAnalysis.resume_id == resume.id).first()
    if existing:
        db.delete(existing)
        
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="analyze_resume",
        description=f"Analyzed resume: {resume.filename} (Score: {analysis.score})"
    )
    db.add(log)
    db.commit()

    return analysis


@router.post("/{id}/job-match", response_model=ATSReportOut)
def match_job_description(
    id: int,
    title: str = Form(...),
    company: str = Form(...),
    jd_text: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.id == id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Save Job Description
    jd = JobDescription(
        user_id=current_user.id,
        title=title,
        company=company,
        text=jd_text
    )
    db.add(jd)
    db.commit()
    db.refresh(jd)

    # Generate ATS comparison report
    report_data = calculate_ats_report(resume.extracted_text, jd_text)

    # Store ATS report
    report = ATSReport(
        resume_id=resume.id,
        job_description_id=jd.id,
        user_id=current_user.id,
        scores=report_data,
        suggestions=report_data
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="job_match",
        description=f"Matched resume {resume.filename} to {title} at {company} (Match: {report_data.get('overall_score', 0)}%)"
    )
    db.add(log)
    db.commit()

    return report


@router.post("/{id}/ats-score", response_model=ATSReportOut)
def standalone_ats_score(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.id == id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Standalone ATS parsing based on standard resume guidelines (no JD match)
    report_data = calculate_ats_report(resume.extracted_text, "Standard Resume Quality Guidelines")

    report = ATSReport(
        resume_id=resume.id,
        job_description_id=None,
        user_id=current_user.id,
        scores=report_data,
        suggestions=report_data
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="ats_score",
        description=f"Ran standalone ATS check on resume: {resume.filename}"
    )
    db.add(log)
    db.commit()

    return report


@router.post("/tailored", response_model=TailoredResumeOut)
def tailor_resume(
    req: TailorResumeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume_text = req.existing_text or ""
    if req.resume_id:
        resume = db.query(Resume).filter(Resume.id == req.resume_id, Resume.user_id == current_user.id).first()
        if resume:
            resume_text = resume.extracted_text

    tailored_data = generate_tailored_resume(resume_text, req.job_description, req.target_role or "Software Engineer")

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="tailor_resume",
        description=f"Generated tailored CV for target role: {req.target_role}"
    )
    db.add(log)
    db.commit()

    return tailored_data

