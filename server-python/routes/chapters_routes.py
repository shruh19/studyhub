from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
from models import Chapter, User
from auth import get_current_user_id
from schemas import ChapterCreate, ChapterStatusUpdate, ChapterOut, ChapterContentUpdate

router = APIRouter()


def _out(c: Chapter) -> ChapterOut:
    return ChapterOut(
        id=str(c.id), exam_id=c.exam_id, subject_id=c.subject_id,
        title=c.title, content=c.content,
        key_points=c.key_points or [], previous_year_qs=c.previous_year_qs or [],
        subsections=c.subsections or [],
        author_id=str(c.author_id), author_name=c.author_name,
        status=c.status, created_at=c.created_at, updated_at=c.updated_at,
    )


def _require_admin(user_id: str, db: Session):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")


# ── Public ────────────────────────────────────────────────────────────────────

@router.get("/", response_model=list[ChapterOut])
def list_published(exam_id: str = Query(...), db: Session = Depends(get_db)):
    """All users — returns published chapters for the given exam."""
    chapters = (
        db.query(Chapter)
        .filter(Chapter.exam_id == exam_id, Chapter.status == "published")
        .order_by(Chapter.created_at.desc())
        .all()
    )
    return [_out(c) for c in chapters]


# ── Authenticated user ─────────────────────────────────────────────────────────

@router.post("/", response_model=ChapterOut, status_code=201)
def submit_chapter(
    body: ChapterCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Any logged-in user — submit a chapter. Admin-created chapters start as draft; user-submitted as pending."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    status = "draft" if user.role == "admin" else "pending"
    chapter = Chapter(
        exam_id=body.exam_id,
        subject_id=body.subject_id,
        title=body.title,
        content=body.content,
        key_points=body.key_points,
        previous_year_qs=body.previous_year_qs,
        subsections=body.subsections,
        author_id=user.id,
        author_name=user.name,
        status=status,
    )
    db.add(chapter)
    db.commit()
    db.refresh(chapter)
    return _out(chapter)


# ── Admin ─────────────────────────────────────────────────────────────────────

@router.get("/pending", response_model=list[ChapterOut])
def list_pending(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — returns all pending chapters."""
    _require_admin(user_id, db)
    chapters = (
        db.query(Chapter)
        .filter(Chapter.status == "pending")
        .order_by(Chapter.created_at.asc())
        .all()
    )
    return [_out(c) for c in chapters]


@router.get("/all", response_model=list[ChapterOut])
def list_all_admin(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — returns all chapters regardless of status."""
    _require_admin(user_id, db)
    chapters = (
        db.query(Chapter)
        .order_by(Chapter.created_at.desc())
        .all()
    )
    return [_out(c) for c in chapters]


@router.put("/{chapter_id}/status", response_model=ChapterOut)
def update_status(
    chapter_id: str,
    body: ChapterStatusUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — publish, reject, or mark for deletion."""
    _require_admin(user_id, db)
    if body.status not in ("published", "rejected", "pending_delete", "draft"):
        raise HTTPException(status_code=400, detail="Invalid status value")
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    chapter.status = body.status
    chapter.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(chapter)
    return _out(chapter)


@router.put("/{chapter_id}/content", response_model=ChapterOut)
def update_content(
    chapter_id: str,
    body: ChapterContentUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — update chapter fields (title, content, subsections, etc.)."""
    _require_admin(user_id, db)
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    if body.exam_id          is not None: chapter.exam_id          = body.exam_id
    if body.subject_id       is not None: chapter.subject_id       = body.subject_id
    if body.title            is not None: chapter.title            = body.title
    if body.content          is not None: chapter.content          = body.content
    if body.key_points       is not None: chapter.key_points       = body.key_points
    if body.previous_year_qs is not None: chapter.previous_year_qs = body.previous_year_qs
    if body.subsections      is not None: chapter.subsections      = body.subsections
    if body.author_name      is not None: chapter.author_name      = body.author_name
    chapter.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(chapter)
    return _out(chapter)


@router.delete("/{chapter_id}", status_code=204)
def delete_chapter(
    chapter_id: str,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — hard-delete a chapter."""
    _require_admin(user_id, db)
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    db.delete(chapter)
    db.commit()
