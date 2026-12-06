from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, HTTPException, Query, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import DynamicExam, DynamicSubject, User
from schemas import (
    DynamicExamCreate, DynamicExamUpdate, DynamicExamOut,
    DynamicSubjectCreate, DynamicSubjectUpdate, DynamicSubjectOut,
    StatusBody,
)
from auth import get_current_user_id

router = APIRouter()

VALID_STATUSES = {'draft', 'published', 'pending_delete', 'rejected'}


def _require_admin(user_id: str, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    return user


def _exam_out(e: DynamicExam) -> DynamicExamOut:
    return DynamicExamOut(id=str(e.id), name=e.name, slug=e.slug, status=e.status, created_at=e.created_at)


def _sub_out(s: DynamicSubject) -> DynamicSubjectOut:
    return DynamicSubjectOut(id=str(s.id), exam_id=s.exam_id, name=s.name, slug=s.slug, status=s.status, created_at=s.created_at)


# ── Subjects (all fixed paths before /{exam_id}) ─────────────────────────────

@router.get("/subjects", response_model=List[DynamicSubjectOut])
def list_subjects_public(
    exam_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Public — returns published subjects, optionally filtered by exam."""
    q = db.query(DynamicSubject).filter(DynamicSubject.status == 'published')
    if exam_id:
        q = q.filter(DynamicSubject.exam_id == exam_id)
    return [_sub_out(s) for s in q.order_by(DynamicSubject.created_at).all()]


@router.get("/subjects/all", response_model=List[DynamicSubjectOut])
def list_subjects_admin(
    exam_id: Optional[str] = Query(None),
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — returns all subjects regardless of status."""
    _require_admin(user_id, db)
    q = db.query(DynamicSubject)
    if exam_id:
        q = q.filter(DynamicSubject.exam_id == exam_id)
    return [_sub_out(s) for s in q.order_by(DynamicSubject.created_at).all()]


@router.post("/subjects", response_model=DynamicSubjectOut, status_code=201)
def create_subject(
    body: DynamicSubjectCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    sub = DynamicSubject(exam_id=body.exam_id, name=body.name, slug=body.slug, status='draft')
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return _sub_out(sub)


@router.put("/subjects/{subject_id}", response_model=DynamicSubjectOut)
def update_subject(
    subject_id: str,
    body: DynamicSubjectUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    sub = db.query(DynamicSubject).filter(DynamicSubject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found")
    if body.exam_id is not None:
        sub.exam_id = body.exam_id
    if body.name is not None:
        sub.name = body.name
    if body.slug is not None:
        sub.slug = body.slug
    if sub.status == 'published':
        sub.status = 'draft'
    db.commit()
    db.refresh(sub)
    return _sub_out(sub)


@router.put("/subjects/{subject_id}/status", response_model=DynamicSubjectOut)
def set_subject_status(
    subject_id: str,
    body: StatusBody,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    status = body.status
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status '{status}'")
    sub = db.query(DynamicSubject).filter(DynamicSubject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found")
    sub.status = status
    db.commit()
    db.refresh(sub)
    return _sub_out(sub)


@router.delete("/subjects/{subject_id}", status_code=204)
def delete_subject(
    subject_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    sub = db.query(DynamicSubject).filter(DynamicSubject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(sub)
    db.commit()


# ── Exams ─────────────────────────────────────────────────────────────────────

@router.get("/", response_model=List[DynamicExamOut])
def list_exams_public(db: Session = Depends(get_db)):
    """Public — returns only published exams."""
    return [_exam_out(e) for e in db.query(DynamicExam).filter(DynamicExam.status == 'published').order_by(DynamicExam.created_at).all()]


@router.get("/all", response_model=List[DynamicExamOut])
def list_exams_admin(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — returns all exams regardless of status."""
    _require_admin(user_id, db)
    return [_exam_out(e) for e in db.query(DynamicExam).order_by(DynamicExam.created_at).all()]


@router.post("/", response_model=DynamicExamOut, status_code=201)
def create_exam(
    body: DynamicExamCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    if db.query(DynamicExam).filter(DynamicExam.slug == body.slug).first():
        raise HTTPException(status_code=409, detail=f"Slug '{body.slug}' already exists")
    exam = DynamicExam(name=body.name, slug=body.slug, status='draft')
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return _exam_out(exam)


@router.put("/{exam_id}", response_model=DynamicExamOut)
def update_exam(
    exam_id: str,
    body: DynamicExamUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    exam = db.query(DynamicExam).filter(DynamicExam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    if body.name is not None:
        exam.name = body.name
    if body.slug is not None:
        if body.slug != exam.slug:
            if db.query(DynamicExam).filter(DynamicExam.slug == body.slug).first():
                raise HTTPException(status_code=409, detail=f"Slug '{body.slug}' already exists")
        exam.slug = body.slug
    if exam.status == 'published':
        exam.status = 'draft'
    db.commit()
    db.refresh(exam)
    return _exam_out(exam)


@router.put("/{exam_id}/status", response_model=DynamicExamOut)
def set_exam_status(
    exam_id: str,
    body: StatusBody,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    status = body.status
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status '{status}'")
    exam = db.query(DynamicExam).filter(DynamicExam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    exam.status = status
    db.commit()
    db.refresh(exam)
    return _exam_out(exam)


@router.delete("/{exam_id}", status_code=204)
def delete_exam(
    exam_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    _require_admin(user_id, db)
    exam = db.query(DynamicExam).filter(DynamicExam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    db.query(DynamicSubject).filter(DynamicSubject.exam_id == exam.slug).delete()
    db.delete(exam)
    db.commit()
