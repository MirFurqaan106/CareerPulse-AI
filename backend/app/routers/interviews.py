from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Resume, JobDescription, InterviewSession, ActivityLog, User
from ..schemas import StartSessionIn, InterviewSessionOut, AnswerSubmit, AnswerFeedbackOut
from ..auth import get_current_user
from ..gemini_service import generate_interview_questions, evaluate_interview_answer

router = APIRouter(prefix="/interviews", tags=["interviews"])


@router.post("/sessions", response_model=InterviewSessionOut)
def start_interview_session(
    session_in: StartSessionIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify resume
    resume = db.query(Resume).filter(Resume.id == session_in.resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )

    # Verify job description if provided
    jd_text = ""
    if session_in.job_description_id:
        jd = db.query(JobDescription).filter(
            JobDescription.id == session_in.job_description_id,
            JobDescription.user_id == current_user.id
        ).first()
        if jd:
            jd_text = jd.text

    # Generate questions
    questions = generate_interview_questions(
        resume.extracted_text,
        jd_text,
        session_in.difficulty,
        session_in.question_type
    )

    if not questions or len(questions) == 0:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate mock interview questions."
        )

    # Initialize transcript with the first system/interviewer greeting
    first_greeting = f"Hello! Welcome to your mock interview. I will be your interviewer today. Let's start with the first question: {questions[0]}"
    transcript = [
        {"role": "interviewer", "text": first_greeting}
    ]

    # Create session
    session = InterviewSession(
        user_id=current_user.id,
        resume_id=session_in.resume_id,
        job_description_id=session_in.job_description_id,
        difficulty=session_in.difficulty,
        question_type=session_in.question_type,
        questions=questions,
        transcript=transcript,
        feedback=[],
        current_question_index=0,
        is_completed=False
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    # Log activity
    log = ActivityLog(
        user_id=current_user.id,
        action_type="mock_interview_start",
        description=f"Started mock interview: {session_in.question_type} ({session_in.difficulty})"
    )
    db.add(log)
    db.commit()

    return session


@router.post("/sessions/{id}/answer", response_model=AnswerFeedbackOut)
def submit_session_answer(
    id: int,
    answer_in: AnswerSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(InterviewSession.id == id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview session not found"
        )

    if session.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This interview session is already completed"
        )

    current_idx = session.current_question_index
    current_question = session.questions[current_idx]

    # Evaluate the user's answer
    resume = db.query(Resume).filter(Resume.id == session.resume_id).first()
    resume_text = resume.extracted_text if resume else ""
    
    evaluation = evaluate_interview_answer(current_question, answer_in.answer, resume_text)

    # Update transcript
    transcript = list(session.transcript)
    transcript.append({"role": "user", "text": answer_in.answer})

    # Update feedback list
    feedback = list(session.feedback)
    feedback.append({
        "question": current_question,
        "answer": answer_in.answer,
        **evaluation
    })

    # Progress to next question or complete session
    next_question = None
    is_completed = False
    new_index = current_idx + 1

    if new_index < len(session.questions):
        next_question = session.questions[new_index]
        transcript.append({"role": "interviewer", "text": next_question})
        session.current_question_index = new_index
    else:
        is_completed = True
        session.is_completed = True
        transcript.append({"role": "interviewer", "text": "Thank you! That concludes our mock interview session. I have compiled your feedback and scores."})

    # Update lists
    session.transcript = transcript
    session.feedback = feedback
    db.commit()

    # Log completion if finished
    if is_completed:
        log = ActivityLog(
            user_id=current_user.id,
            action_type="mock_interview_complete",
            description=f"Completed mock interview session: {session.question_type}"
        )
        db.add(log)
        db.commit()

    return {
        "communication_score": evaluation.get("communication_score", 0),
        "technical_score": evaluation.get("technical_score", 0),
        "confidence_score": evaluation.get("confidence_score", 0),
        "grammar_feedback": evaluation.get("grammar_feedback", ""),
        "suggested_better_answer": evaluation.get("suggested_better_answer", ""),
        "next_question": next_question,
        "is_completed": is_completed
    }


@router.get("/sessions", response_model=List[InterviewSessionOut])
def list_interview_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).order_by(InterviewSession.created_at.desc()).all()


@router.get("/sessions/{id}", response_model=InterviewSessionOut)
def get_interview_session(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(InterviewSession.id == id, InterviewSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    return session
