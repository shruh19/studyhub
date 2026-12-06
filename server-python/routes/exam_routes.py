from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import DynamicExam, DynamicSubject, User
from schemas import DynamicExamCreate, DynamicExamOut, DynamicSubjectCreate, DynamicSubjectOut
from auth import get_current_user_id

router = APIRouter()


def _require_admin(user_id: str, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    return user


# ── Subjects (declared before /{id} to avoid path conflict) ──────────────────

@router.get("/subjects", response_model=List[DynamicSubjectOut])
def list_subjects(
    exam_id: Optional[str] = Query(None),
    db:      Session = Depends(get_db),
):
    q = db.query(DynamicSubject)
    if exam_id:
        q = q.filter(DynamicSubject.exam_id == exam_id)
    return q.order_by(DynamicSubject.created_at).all()


@router.post("/subjects", response_model=DynamicSubjectOut)
def create_subject(
    body:    DynamicSubjectCreate,
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    _require_admin(user_id, db)
    sub = DynamicSubject(**body.model_dump())
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return sub


@router.delete("/subjects/{subject_id}", status_code=204)
def delete_subject(
    subject_id: str,
    user_id:    str = Depends(get_current_user_id),
    db:         Session = Depends(get_db),
):
    _require_admin(user_id, db)
    sub = db.query(DynamicSubject).filter(DynamicSubject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(sub)
    db.commit()


# ── Exams ─────────────────────────────────────────────────────────────────────

@router.get("/", response_model=List[DynamicExamOut])
def list_exams(db: Session = Depends(get_db)):
    return db.query(DynamicExam).order_by(DynamicExam.created_at).all()


@router.post("/", response_model=DynamicExamOut)
def create_exam(
    body:    DynamicExamCreate,
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    _require_admin(user_id, db)
    if db.query(DynamicExam).filter(DynamicExam.slug == body.slug).first():
        raise HTTPException(status_code=409, detail=f"Slug '{body.slug}' already exists")
    exam = DynamicExam(**body.model_dump())
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return exam


@router.delete("/{exam_id}", status_code=204)
def delete_exam(
    exam_id: str,
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    _require_admin(user_id, db)
    exam = db.query(DynamicExam).filter(DynamicExam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    # Cascade-delete its subjects
    db.query(DynamicSubject).filter(DynamicSubject.exam_id == exam.slug).delete()
    db.delete(exam)
    db.commit()
