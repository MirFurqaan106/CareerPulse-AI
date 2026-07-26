from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- AUTH SCHEMAS ---

class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    preferred_roles: Optional[str] = None
    preferred_locations: Optional[str] = None
    skills: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    portfolio: Optional[str] = None

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: Optional[str]
    avatar_url: Optional[str]
    preferred_roles: Optional[str]
    preferred_locations: Optional[str]
    skills: Optional[str]
    github: Optional[str]
    linkedin: Optional[str]
    portfolio: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None

# --- RESUME & ANALYSIS SCHEMAS ---

class ResumeOut(BaseModel):
    id: int
    filename: str
    created_at: datetime

    class Config:
        from_attributes = True

class ResumeAnalysisOut(BaseModel):
    id: int
    resume_id: int
    score: int
    suggestions: Optional[str]
    detailed_analysis: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

class JobDescriptionIn(BaseModel):
    title: str
    company: str
    text: str

class JobDescriptionOut(BaseModel):
    id: int
    title: str
    company: str
    text: str
    created_at: datetime

    class Config:
        from_attributes = True

class ATSReportOut(BaseModel):
    id: int
    resume_id: int
    job_description_id: Optional[int]
    scores: Dict[str, Any]
    suggestions: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

# --- INTERVIEW SCHEMAS ---

class StartSessionIn(BaseModel):
    resume_id: int
    job_description_id: Optional[int] = None
    difficulty: str = "Medium"  # Easy, Medium, Hard
    question_type: str = "Technical"  # Technical, Behavioural, System Design, Coding, HR

class InterviewSessionOut(BaseModel):
    id: int
    resume_id: int
    difficulty: str
    question_type: str
    questions: List[str]
    transcript: List[Dict[str, str]]
    feedback: List[Dict[str, Any]]
    current_question_index: int
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True

class AnswerSubmit(BaseModel):
    answer: str

class AnswerFeedbackOut(BaseModel):
    communication_score: int
    technical_score: int
    confidence_score: int
    grammar_feedback: str
    suggested_better_answer: str
    next_question: Optional[str]
    is_completed: bool

# --- GENERATOR SCHEMAS ---

class CoverLetterIn(BaseModel):
    resume_id: int
    company_name: str
    job_role: str
    job_description: Optional[str] = None
    tone: str = "Professional"  # Professional, Friendly, Formal

class CoverLetterOut(BaseModel):
    id: int
    resume_id: int
    company_name: str
    job_role: str
    content: str
    tone: str
    created_at: datetime

    class Config:
        from_attributes = True

class EmailIn(BaseModel):
    email_type: str  # Application, Follow-up, Thank You, Confirmation, Acceptance, Rejection
    company_name: str
    job_role: str
    details: Optional[str] = None

class EmailOut(BaseModel):
    id: int
    email_type: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- CAREER SCHEMAS ---

class CareerInsightsOut(BaseModel):
    id: int
    resume_id: int
    insights: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

# --- HISTORY & ACTIVITY LOG SCHEMAS ---

class ActivityLogOut(BaseModel):
    id: int
    action_type: str
    description: str
    created_at: datetime

    class Config:
        from_attributes = True

class HistoryOut(BaseModel):
    resumes: List[ResumeOut]
    analyses: List[ResumeAnalysisOut]
    interviews: List[InterviewSessionOut]
    cover_letters: List[CoverLetterOut]
    emails: List[EmailOut]
    activities: List[ActivityLogOut]

# --- TAILORED RESUME BUILDER SCHEMAS ---

class TailorResumeRequest(BaseModel):
    resume_id: Optional[int] = None
    job_description: str
    target_role: Optional[str] = "Software Engineer"
    existing_text: Optional[str] = None

class ExperienceItem(BaseModel):
    title: str
    company: str
    period: str
    bullets: List[str]

class ProjectItem(BaseModel):
    title: str
    technologies: str
    description: str

class TailoredResumeOut(BaseModel):
    full_name: str
    email: str
    phone: str
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    summary: str
    skills: List[str]
    experience: List[ExperienceItem]
    projects: List[ProjectItem]
    education: List[Dict[str, str]]

