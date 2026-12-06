from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any
from datetime import datetime


class StatusBody(BaseModel):
    status: str


# ── Auth ──────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email:    str
    name:     str = ""
    password: str

class UserOut(BaseModel):
    id:    str
    name:  str
    email: str
    role:  str = "user"

class UserAdminOut(UserOut):
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)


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

    model_config = ConfigDict(from_attributes=True)



# ── Chapters ──────────────────────────────────────────────────────────────────

class ChapterCreate(BaseModel):
    exam_id:          str
    subject_id:       str
    title:            str
    content:          str       = ""
    key_points:       List[str] = []
    previous_year_qs: List[str] = []
    subsections:      List[Any] = []

class ChapterStatusUpdate(BaseModel):
    status: str  # "published", "rejected", "pending_delete", or "draft"

class ChapterContentUpdate(BaseModel):
    exam_id:          Optional[str]      = None
    subject_id:       Optional[str]      = None
    title:            Optional[str]      = None
    content:          Optional[str]      = None
    key_points:       Optional[List[str]] = None
    previous_year_qs: Optional[List[str]] = None
    subsections:      Optional[List[Any]] = None
    author_name:      Optional[str]      = None

class ChapterOut(BaseModel):
    id:               str
    exam_id:          str
    subject_id:       str
    title:            str
    content:          str
    key_points:       List[str]
    previous_year_qs: List[str]
    subsections:      List[Any]
    author_id:        str
    author_name:      str
    status:           str
    created_at:       datetime
    updated_at:       datetime

    model_config = ConfigDict(from_attributes=True)


# ── Feedback ──────────────────────────────────────────────────────────────────

class FeedbackCreate(BaseModel):
    chapter_id:    str
    chapter_title: str
    exam_id:       str
    exam_name:     str = ""
    subject_id:    str
    subject_name:  str = ""
    issue_type:    str
    description:   str

class FeedbackStatusUpdate(BaseModel):
    status: str  # "resolved"

class FeedbackOut(BaseModel):
    id:            str
    chapter_id:    str
    chapter_title: str
    exam_id:       str
    exam_name:     str
    subject_id:    str
    subject_name:  str
    issue_type:    str
    description:   str
    user_id:       str
    user_name:     str
    user_email:    str
    status:        str
    created_at:    datetime

    model_config = ConfigDict(from_attributes=True)


# ── PYQ Papers ────────────────────────────────────────────────────────────────

class PYQPaperCreate(BaseModel):
    exam_id:  str
    stage:    str
    year:     str
    name:     str
    lang:     List[str] = ['EN']
    source:   str       = 'kpsc'
    url:      str
    download: bool      = False
    note:     Optional[str] = None
    status:   str       = 'draft'

class PYQPaperUpdate(BaseModel):
    exam_id:  Optional[str] = None
    stage:    Optional[str] = None
    year:     Optional[str] = None
    name:     Optional[str] = None
    lang:     Optional[List[str]] = None
    source:   Optional[str] = None
    url:      Optional[str] = None
    download: Optional[bool] = None
    note:     Optional[str] = None

class PYQPaperOut(PYQPaperCreate):
    id:         str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ── Dynamic Exams & Subjects ──────────────────────────────────────────────────

class DynamicExamCreate(BaseModel):
    name: str
    slug: str
    status: str = 'draft'

class DynamicExamUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None

class DynamicExamOut(BaseModel):
    id:         str
    name:       str
    slug:       str
    status:     str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class DynamicSubjectCreate(BaseModel):
    exam_id: str
    name:    str
    slug:    str
    status:  str = 'draft'

class DynamicSubjectUpdate(BaseModel):
    exam_id: Optional[str] = None
    name:    Optional[str] = None
    slug:    Optional[str] = None

class DynamicSubjectOut(BaseModel):
    id:         str
    exam_id:    str
    name:       str
    slug:       str
    status:     str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ── Articles ──────────────────────────────────────────────────────────────────

class ArticleCreate(BaseModel):
    title:          str
    date:           str
    category:       str    = "General"
    exam_type:      str    = "Both"
    summary:        str    = ""
    what_happened:  str    = ""
    why_important:  str    = ""
    exam_relevance: List[Any] = []
    key_facts:      List[str] = []
    practice_q:     Optional[Any] = None
    source_name:    str    = ""
    source_url:     str    = ""
    status:         str    = "draft"

class ArticleUpdate(ArticleCreate):
    pass

class ArticleOut(BaseModel):
    id:             str
    title:          str
    date:           str
    category:       str
    exam_type:      str
    summary:        str
    what_happened:  str
    why_important:  str
    exam_relevance: List[Any]
    key_facts:      List[str]
    practice_q:     Optional[Any]
    source_name:    str
    source_url:     str
    status:         str
    created_at:     datetime
    updated_at:     datetime

    model_config = ConfigDict(from_attributes=True)
