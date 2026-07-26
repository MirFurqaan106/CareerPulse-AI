from fastapi import FastAPI, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict, Any

from .database import engine, Base, get_db
from .models import User, Resume, ResumeAnalysis, InterviewSession, CoverLetter, Email, ActivityLog, ATSReport
from .auth import router as auth_router, get_current_user
from .routers.resumes import router as resumes_router
from .routers.interviews import router as interviews_router
from .routers.generators import router as generators_router
from .routers.career import router as career_router
from .routers.history import router as history_router

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CareerPulse AI API",
    description="Backend API powering CareerPulse AI — Resume & Interview Assistant",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_cors_headers(request, call_next):
    origin = request.headers.get("origin", "*")
    if request.method == "OPTIONS":
        from fastapi.responses import Response
        response = Response(status_code=204)
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Methods"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        return response

    response = await call_next(request)
    response.headers["Access-Control-Allow-Origin"] = origin
    response.headers["Access-Control-Allow-Credentials"] = "true"
    response.headers["Access-Control-Allow-Methods"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "*"
    return response

# Mount module routers under /api
app.include_router(auth_router, prefix="/api")
app.include_router(resumes_router, prefix="/api")
app.include_router(interviews_router, prefix="/api")
app.include_router(generators_router, prefix="/api")
app.include_router(career_router, prefix="/api")
app.include_router(history_router, prefix="/api")


@app.get("/")
def health_check():
    return {"status": "healthy", "service": "AI Resume & Interview Copilot API"}


@app.get("/api/dashboard/stats")
def get_dashboard_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_id = current_user.id
    
    # 1. Total Resumes Uploaded
    resumes_count = db.query(Resume).filter(Resume.user_id == user_id).count()

    # 2. Average Resume Score
    avg_score_res = db.query(func.avg(ResumeAnalysis.score)).filter(ResumeAnalysis.user_id == user_id).scalar()
    avg_resume_score = round(float(avg_score_res)) if avg_score_res is not None else 0

    # 3. Total Interview Sessions
    interviews_count = db.query(InterviewSession).filter(InterviewSession.user_id == user_id).count()
    completed_interviews = db.query(InterviewSession).filter(InterviewSession.user_id == user_id, InterviewSession.is_completed == True).count()

    # 4. Cover Letters and Emails Generated
    cover_letters_count = db.query(CoverLetter).filter(CoverLetter.user_id == user_id).count()
    emails_count = db.query(Email).filter(Email.user_id == user_id).count()

    # 5. ATS Reports & Average Match
    ats_count = db.query(ATSReport).filter(ATSReport.user_id == user_id).count()

    # 6. ATS Score History (for charts)
    ats_reports = db.query(ATSReport).filter(ATSReport.user_id == user_id).order_by(ATSReport.created_at.asc()).all()
    ats_history = []
    for report in ats_reports:
        # Extract score from JSON report
        score = report.scores.get("overall_score", 0) if isinstance(report.scores, dict) else 0
        ats_history.append({
            "date": report.created_at.strftime("%b %d"),
            "score": score
        })

    # 7. Recent Activities
    activities = db.query(ActivityLog).filter(ActivityLog.user_id == user_id).order_by(ActivityLog.created_at.desc()).limit(7).all()
    recent_activity = [
        {
            "id": act.id,
            "action_type": act.action_type,
            "description": act.description,
            "time": act.created_at.strftime("%Y-%m-%dT%H:%M:%SZ")
        }
        for act in activities
    ]

    return {
        "resumes_count": resumes_count,
        "avg_resume_score": avg_resume_score,
        "interviews_count": interviews_count,
        "completed_interviews": completed_interviews,
        "cover_letters_count": cover_letters_count,
        "emails_count": emails_count,
        "ats_count": ats_count,
        "ats_history": ats_history,
        "recent_activity": recent_activity
    }
