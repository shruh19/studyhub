from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, Depends
from fastapi.responses import Response
import httpx
from urllib.parse import urlparse, unquote
from datetime import datetime
from sqlalchemy.orm import Session
from database import get_db
from models import PYQPaper, User
from schemas import PYQPaperCreate, PYQPaperUpdate, PYQPaperOut, StatusBody
from auth import get_current_user_id

router = APIRouter()

ALLOWED_DOMAINS = {
    'www.pyqsathi.com',
    'pyqsathi.com',
    'kpsc.kar.nic.in',
    'www.kpsc.kar.nic.in',
    'kpsc.karnataka.gov.in',
    'demo.karnataka.gov.in',
    'web.archive.org',
}

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
    'Accept': 'application/pdf,application/octet-stream,*/*',
}


@router.get("/proxy")
async def proxy_pdf(url: str = Query(..., description="Encoded URL of the PDF to proxy")):
    parsed = urlparse(url)
    if parsed.netloc not in ALLOWED_DOMAINS:
        raise HTTPException(status_code=400, detail="URL domain not allowed")

    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30) as client:
            resp = await client.get(url, headers=HEADERS)
            resp.raise_for_status()
    except httpx.HTTPStatusError as e:
        sc = e.response.status_code
        if sc == 429:
            raise HTTPException(status_code=503, detail="Download source is busy — please try again in a few seconds.")
        raise HTTPException(status_code=502, detail=f"Source returned HTTP {sc}")
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Could not connect to source")

    content_type = resp.headers.get('content-type', '').lower()

    orig_path = urlparse(url).path
    path_parts = orig_path.rstrip('/').split('/')
    raw_name = next((p for p in reversed(path_parts) if p), 'paper')
    raw_name = unquote(raw_name)
    filename = raw_name if '.' in raw_name else raw_name + '.pdf'
    filename = filename.replace('"', '').replace('\\', '')

    if 'html' in content_type:
        raise HTTPException(
            status_code=422,
            detail="Source returned an HTML page instead of a PDF. The direct download link may have changed."
        )

    return Response(
        content=resp.content,
        media_type='application/pdf',
        headers={
            'Content-Disposition': f'attachment; filename="{filename}"',
            'Cache-Control': 'public, max-age=86400',
        },
    )


# ── Helpers ───────────────────────────────────────────────────────────────────

def _require_admin(user_id: str, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user or user.role != 'admin':
        raise HTTPException(status_code=403, detail="Admin only")
    return user


def _out(p: PYQPaper) -> PYQPaperOut:
    return PYQPaperOut(
        id=str(p.id), exam_id=p.exam_id, stage=p.stage, year=p.year,
        name=p.name, lang=p.lang or [], source=p.source, url=p.url,
        download=p.download, note=p.note, status=p.status,
        created_at=p.created_at,
    )


VALID_STATUSES = {'draft', 'published', 'pending_delete', 'rejected'}


# ── Public ────────────────────────────────────────────────────────────────────

@router.get("/papers", response_model=List[PYQPaperOut])
def list_papers(
    exam_id: Optional[str] = Query(None),
    stage:   Optional[str] = Query(None),
    db:      Session = Depends(get_db),
):
    """Public — returns published papers only."""
    q = db.query(PYQPaper).filter(PYQPaper.status == 'published')
    if exam_id:
        q = q.filter(PYQPaper.exam_id == exam_id)
    if stage:
        q = q.filter(PYQPaper.stage == stage)
    return [_out(p) for p in q.order_by(PYQPaper.year.desc(), PYQPaper.created_at).all()]


# ── Admin ─────────────────────────────────────────────────────────────────────

@router.get("/papers/all", response_model=List[PYQPaperOut])
def list_all_papers(
    exam_id: Optional[str] = Query(None),
    stage:   Optional[str] = Query(None),
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    """Admin — returns all papers regardless of status."""
    _require_admin(user_id, db)
    q = db.query(PYQPaper)
    if exam_id:
        q = q.filter(PYQPaper.exam_id == exam_id)
    if stage:
        q = q.filter(PYQPaper.stage == stage)
    return [_out(p) for p in q.order_by(PYQPaper.year.desc(), PYQPaper.created_at).all()]


@router.post("/papers", response_model=PYQPaperOut, status_code=201)
def create_paper(
    body:    PYQPaperCreate,
    user_id: str = Depends(get_current_user_id),
    db:      Session = Depends(get_db),
):
    _require_admin(user_id, db)
    data = body.model_dump()
    data['status'] = 'draft'
    paper = PYQPaper(**data)
    db.add(paper)
    db.commit()
    db.refresh(paper)
    return _out(paper)


@router.put("/papers/{paper_id}", response_model=PYQPaperOut)
def update_paper(
    paper_id: str,
    body:     PYQPaperUpdate,
    user_id:  str = Depends(get_current_user_id),
    db:       Session = Depends(get_db),
):
    """Admin — update any fields; reverts published → draft."""
    _require_admin(user_id, db)
    paper = db.query(PYQPaper).filter(PYQPaper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(paper, k, v)
    if paper.status == 'published':
        paper.status = 'draft'
    db.commit()
    db.refresh(paper)
    return _out(paper)


@router.put("/papers/{paper_id}/status", response_model=PYQPaperOut)
def set_paper_status(
    paper_id: str,
    body:     StatusBody,
    user_id:  str = Depends(get_current_user_id),
    db:       Session = Depends(get_db),
):
    _require_admin(user_id, db)
    status = body.status
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status '{status}'")
    paper = db.query(PYQPaper).filter(PYQPaper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    paper.status = status
    db.commit()
    db.refresh(paper)
    return _out(paper)


@router.delete("/papers/{paper_id}", status_code=204)
def delete_paper(
    paper_id: str,
    user_id:  str = Depends(get_current_user_id),
    db:       Session = Depends(get_db),
):
    _require_admin(user_id, db)
    paper = db.query(PYQPaper).filter(PYQPaper.id == paper_id).first()
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    db.delete(paper)
    db.commit()
