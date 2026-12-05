from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
from models import Note, Section
from auth import get_current_user_id
from schemas import NoteCreate, NoteUpdate, NoteOut, BulkNoteCreate

router = APIRouter()


def _out(n: Note) -> NoteOut:
    return NoteOut(
        id=str(n.id),
        title=n.title or "Untitled Note",
        content=n.content or "",
        section_id=str(n.section_id) if n.section_id else None,
        created_at=n.created_at,
        updated_at=n.updated_at,
    )


def _resolve_section(db: Session, user_id: str, section_id: str | None) -> str | None:
    if not section_id:
        return None
    section = db.query(Section).filter(Section.id == section_id, Section.user_id == user_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    return section_id


@router.get("/", response_model=list[NoteOut])
def list_notes(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    notes = db.query(Note).filter(Note.user_id == user_id).order_by(Note.updated_at.desc()).all()
    return [_out(n) for n in notes]


@router.post("/", response_model=NoteOut, status_code=201)
def create_note(body: NoteCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    sid = _resolve_section(db, user_id, body.section_id)
    note = Note(user_id=user_id, title=body.title, content=body.content, section_id=sid)
    db.add(note)
    db.commit()
    db.refresh(note)
    return _out(note)


@router.put("/{note_id}", response_model=NoteOut)
def update_note(note_id: str, body: NoteUpdate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == user_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if body.title   is not None: note.title   = body.title
    if body.content is not None: note.content = body.content
    if body.section_id is not None:
        note.section_id = _resolve_section(db, user_id, body.section_id or None)
    note.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(note)
    return _out(note)


@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: str, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id, Note.user_id == user_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()


@router.post("/bulk", response_model=list[NoteOut], status_code=201)
def bulk_import(notes: list[BulkNoteCreate], user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    """One-shot migration endpoint: imports localStorage notes on first login."""
    created = []
    section_cache: dict[str, str] = {}

    for body in notes:
        sid = None
        if body.section_name:
            name = body.section_name.strip()
            if name not in section_cache:
                section = db.query(Section).filter(Section.user_id == user_id, Section.name == name).first()
                if not section:
                    section = Section(user_id=user_id, name=name)
                    db.add(section)
                    db.flush()
                section_cache[name] = str(section.id)
            sid = section_cache[name]

        note = Note(user_id=user_id, title=body.title, content=body.content, section_id=sid)
        db.add(note)
        created.append(note)

    db.commit()
    for n in created:
        db.refresh(n)
    return [_out(n) for n in created]
