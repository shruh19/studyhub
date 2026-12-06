from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import DynamicExam, DynamicSubject, Chapter, Article, PYQPaper, User
from schemas import DynamicExamOut, DynamicSubjectOut, ChapterOut, ArticleOut
from auth import get_current_user_id
from routes.articles_routes import _out as article_out
from routes.chapters_routes import _out as chapter_out

router = APIRouter()

REVIEW_STATUSES = ('draft', 'pending', 'pending_delete')


def _require_admin(user_id: str, db: Session):
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")


@router.get("/")
def get_pending_review(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Admin — aggregated view of all items awaiting review or pending deletion."""
    _require_admin(user_id, db)

    exams = (
        db.query(DynamicExam)
        .filter(DynamicExam.status.in_(REVIEW_STATUSES))
        .order_by(DynamicExam.created_at.asc())
        .all()
    )
    subjects = (
        db.query(DynamicSubject)
        .filter(DynamicSubject.status.in_(REVIEW_STATUSES))
        .order_by(DynamicSubject.created_at.asc())
        .all()
    )
    chapters = (
        db.query(Chapter)
        .filter(Chapter.status.in_(REVIEW_STATUSES))
        .order_by(Chapter.created_at.asc())
        .all()
    )
    articles = (
        db.query(Article)
        .filter(Article.status.in_(REVIEW_STATUSES))
        .order_by(Article.created_at.asc())
        .all()
    )
    pyq_papers = (
        db.query(PYQPaper)
        .filter(PYQPaper.status.in_(REVIEW_STATUSES))
        .order_by(PYQPaper.created_at.asc())
        .all()
    )

    def exam_out(e):
        return {'id': str(e.id), 'name': e.name, 'slug': e.slug, 'status': e.status, 'created_at': e.created_at.isoformat()}

    def sub_out(s):
        return {'id': str(s.id), 'exam_id': s.exam_id, 'name': s.name, 'slug': s.slug, 'status': s.status, 'created_at': s.created_at.isoformat()}

    def ch_out(c):
        return {'id': str(c.id), 'exam_id': c.exam_id, 'subject_id': c.subject_id, 'title': c.title, 'author_name': c.author_name, 'status': c.status, 'created_at': c.created_at.isoformat()}

    def art_out(a):
        return {'id': str(a.id), 'title': a.title, 'date': a.date, 'category': a.category, 'status': a.status, 'created_at': a.created_at.isoformat()}

    def pyq_out(p):
        return {'id': str(p.id), 'name': p.name, 'exam_id': p.exam_id, 'stage': p.stage, 'year': p.year, 'status': p.status, 'created_at': p.created_at.isoformat()}

    return {
        'exams':    [exam_out(e) for e in exams],
        'subjects': [sub_out(s) for s in subjects],
        'chapters': [ch_out(c) for c in chapters],
        'articles': [art_out(a) for a in articles],
        'pyq':      [pyq_out(p) for p in pyq_papers],
    }
