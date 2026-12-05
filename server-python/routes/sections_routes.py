from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Section
from auth import get_current_user_id
from schemas import SectionCreate, SectionOut

router = APIRouter()


def _out(s: Section) -> SectionOut:
    return SectionOut(id=str(s.id), name=s.name, created_at=s.created_at)


@router.get("/", response_model=list[SectionOut])
def list_sections(user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    sections = db.query(Section).filter(Section.user_id == user_id).order_by(Section.created_at).all()
    return [_out(s) for s in sections]


@router.post("/", response_model=SectionOut, status_code=201)
def create_section(body: SectionCreate, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    existing = db.query(Section).filter(Section.user_id == user_id, Section.name == body.name.strip()).first()
    if existing:
        return _out(existing)
    section = Section(user_id=user_id, name=body.name.strip())
    db.add(section)
    db.commit()
    db.refresh(section)
    return _out(section)


@router.delete("/{section_id}", status_code=204)
def delete_section(section_id: str, user_id: str = Depends(get_current_user_id), db: Session = Depends(get_db)):
    section = db.query(Section).filter(Section.id == section_id, Section.user_id == user_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    db.delete(section)
    db.commit()
