from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import ChapterFeedback, User
from auth import get_current_user_id
from schemas import FeedbackCreate, FeedbackStatusUpdate, FeedbackOut

router = APIRouter()


def _out(f: ChapterFeedback) -> FeedbackOut:
    return FeedbackOut(
        id=str(f.id), chapter_id=f.chapter_id, chapter_title=f.chapter_title,
        exam_id=f.exam_id, exam_name=f.exam_name,
        subject_id=f.subject_id, subject_name=f.subject_name,
        issue_type=f.issue_type, description=f.description,
        user_id=str(f.user_id), user_name=f.user_name, user_email=f.user_email,
        status=f.status, created_at=f.created_at,
    )


def _require_admin(user_id: str, db: Session):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")


# ── Any logged-in user ────────────────────────────────────────────────────────

@router.post("/", response_model=FeedbackOut, status_code=201)
def submit_feedback(
    body: FeedbackCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Submit feedback on a chapter (incorrect info, outdated, etc.)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    fb = ChapterFeedback(
        chapter_id=body.chapter_id,
        chapter_title=body.chapter_title,
        exam_id=body.exam_id,
        exam_name=body.exam_name,
        subject_id=body.subject_id,
        subject_name=body.subject_name,
        issue_type=body.issue_type,
        description=body.description,
        user_id=user.id,
        user_name=user.name,
        user_email=user.email,
        status="open",
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)
    return _out(fb)


# ── Admin ─────────────────────────────────────────────────────────────────────

@router.get("/", response_model=list[FeedbackOut])
def list_feedback(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — list all feedback, newest first."""
    _require_admin(user_id, db)
    items = db.query(ChapterFeedback).order_by(ChapterFeedback.created_at.desc()).all()
    return [_out(f) for f in items]


@router.put("/{feedback_id}/status", response_model=FeedbackOut)
def update_feedback_status(
    feedback_id: str,
    body: FeedbackStatusUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — mark feedback as resolved or reopen."""
    _require_admin(user_id, db)
    if body.status not in ("open", "resolved"):
        raise HTTPException(status_code=400, detail="Status must be 'open' or 'resolved'")
    fb = db.query(ChapterFeedback).filter(ChapterFeedback.id == feedback_id).first()
    if not fb:
        raise HTTPException(status_code=404, detail="Feedback not found")
    fb.status = body.status
    db.commit()
    db.refresh(fb)
    return _out(fb)


@router.delete("/{feedback_id}", status_code=204)
def delete_feedback(
    feedback_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — permanently delete feedback."""
    _require_admin(user_id, db)
    fb = db.query(ChapterFeedback).filter(ChapterFeedback.id == feedback_id).first()
    if not fb:
        raise HTTPException(status_code=404, detail="Feedback not found")
    db.delete(fb)
    db.commit()
