from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
from models import Article, User
from auth import get_current_user_id
from schemas import ArticleCreate, ArticleUpdate, ArticleOut, StatusBody

router = APIRouter()


def _out(a: Article) -> ArticleOut:
    return ArticleOut(
        id=str(a.id), title=a.title, date=a.date,
        category=a.category, exam_type=a.exam_type,
        summary=a.summary, what_happened=a.what_happened, why_important=a.why_important,
        exam_relevance=a.exam_relevance or [], key_facts=a.key_facts or [],
        practice_q=a.practice_q,
        source_name=a.source_name or "", source_url=a.source_url or "",
        status=a.status, created_at=a.created_at, updated_at=a.updated_at,
    )


def _require_admin(user_id: str, db: Session):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")


# ── Public ────────────────────────────────────────────────────────────────────

@router.get("/", response_model=list[ArticleOut])
def list_published(db: Session = Depends(get_db)):
    """All users — returns published articles newest-first."""
    arts = db.query(Article).filter(Article.status == "published").order_by(Article.date.desc(), Article.created_at.desc()).all()
    return [_out(a) for a in arts]


# ── Admin ─────────────────────────────────────────────────────────────────────

@router.get("/all", response_model=list[ArticleOut])
def list_all(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    """Admin — returns all articles (draft + published)."""
    _require_admin(user_id, db)
    arts = db.query(Article).order_by(Article.date.desc(), Article.created_at.desc()).all()
    return [_out(a) for a in arts]


@router.post("/", response_model=ArticleOut, status_code=201)
def create_article(body: ArticleCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    _require_admin(user_id, db)
    art = Article(**body.dict())
    db.add(art)
    db.commit()
    db.refresh(art)
    return _out(art)


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(article_id: str, body: ArticleUpdate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    _require_admin(user_id, db)
    art = db.query(Article).filter(Article.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Article not found")
    for field, val in body.dict().items():
        setattr(art, field, val)
    art.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(art)
    return _out(art)


@router.put("/{article_id}/status", response_model=ArticleOut)
def set_article_status(article_id: str, body: StatusBody, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    _require_admin(user_id, db)
    status = body.status
    if status not in ('draft', 'published', 'pending_delete', 'rejected'):
        raise HTTPException(status_code=400, detail=f"Invalid status '{status}'")
    art = db.query(Article).filter(Article.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Article not found")
    art.status = status
    art.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(art)
    return _out(art)


@router.delete("/{article_id}", status_code=204)
def delete_article(article_id: str, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    _require_admin(user_id, db)
    art = db.query(Article).filter(Article.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Article not found")
    db.delete(art)
    db.commit()
