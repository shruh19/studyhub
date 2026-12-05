from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid


# ── Auth ──────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    name:  str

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


# ── Notes ─────────────────────────────────────────────────────────────────────

class NoteCreate(BaseModel):
    title:      str = "Untitled Note"
    content:    str = ""
    section_id: Optional[str] = None

class BulkNoteCreate(BaseModel):
    title:        str = "Untitled Note"
    content:      str = ""
    section_name: Optional[str] = None  # used only for bulk import (migration)

class NoteUpdate(BaseModel):
    title:      Optional[str] = None
    content:    Optional[str] = None
    section_id: Optional[str] = None   # pass "" to unset

class NoteOut(BaseModel):
    id:         str
    title:      str
    content:    str
    section_id: Optional[str]
    created_at: datetime
    updated_at: datetime
