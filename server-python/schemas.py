from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email:    str
    name:     str = ""
    password: str

class UserOut(BaseModel):
    id:    str
    name:  str
    email: str

class LoginResponse(BaseModel):
    token: str
    user:  UserOut


# ── Sections ──────────────────────────────────────────────────────────────────

class SectionCreate(BaseModel):
    name: str

class SectionOut(BaseModel):
    id:         str
    name:       str
    created_at: datetime

    class Config:
        orm_mode = True


# ── Notes ─────────────────────────────────────────────────────────────────────

class NoteCreate(BaseModel):
    title:      str = "Untitled Note"
    content:    str = ""
    section_id: Optional[str] = None

class BulkNoteCreate(BaseModel):
    title:        str = "Untitled Note"
    content:      str = ""
    section_name: Optional[str] = None

class NoteUpdate(BaseModel):
    title:      Optional[str] = None
    content:    Optional[str] = None
    section_id: Optional[str] = None

class NoteOut(BaseModel):
    id:         str
    title:      str
    content:    str
    section_id: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
