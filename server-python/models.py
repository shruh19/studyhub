import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name          = Column(String(255), nullable=False)
    email         = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)
    role          = Column(String(50), nullable=False, default="user")
    created_at    = Column(DateTime, default=datetime.utcnow)

    notes    = relationship("Note",    back_populates="user", cascade="all, delete-orphan")
    sections = relationship("Section", back_populates="user", cascade="all, delete-orphan")


class Section(Base):
    __tablename__ = "sections"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id    = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name       = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user  = relationship("User",  back_populates="sections")
    notes = relationship("Note",  back_populates="section")


class Note(Base):
    __tablename__ = "notes"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id    = Column(UUID(as_uuid=True), ForeignKey("users.id",    ondelete="CASCADE"),  nullable=False)
    section_id = Column(UUID(as_uuid=True), ForeignKey("sections.id", ondelete="SET NULL"), nullable=True)
    title      = Column(String(500), default="Untitled Note")
    content    = Column(Text,        default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user    = relationship("User",    back_populates="notes")
    section = relationship("Section", back_populates="notes")


class Chapter(Base):
    __tablename__ = "chapters"

    id               = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    exam_id          = Column(String(50),  nullable=False)
    subject_id       = Column(String(50),  nullable=False)
    title            = Column(String(500), nullable=False)
    content          = Column(Text,        nullable=False, default="")
    key_points       = Column(JSONB,       nullable=False, default=list)
    previous_year_qs = Column(JSONB,       nullable=False, default=list)
    subsections      = Column(JSONB,       nullable=False, default=list)
    author_id        = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    author_name      = Column(String(255), nullable=False, default="")
    status           = Column(String(20),  nullable=False, default="pending")
    created_at       = Column(DateTime,    default=datetime.utcnow)
    updated_at       = Column(DateTime,    default=datetime.utcnow, onupdate=datetime.utcnow)


class YoutubeCache(Base):
    __tablename__ = "youtube_cache"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    search_key = Column(String(255), unique=True, nullable=False, index=True)
    videos     = Column(JSONB, nullable=False, default=list)
    cached_at  = Column(DateTime, default=datetime.utcnow)


class ChapterFeedback(Base):
    __tablename__ = "chapter_feedback"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    chapter_id    = Column(String(100),  nullable=False)
    chapter_title = Column(String(500),  nullable=False)
    exam_id       = Column(String(50),   nullable=False)
    exam_name     = Column(String(100),  nullable=False, default="")
    subject_id    = Column(String(50),   nullable=False)
    subject_name  = Column(String(100),  nullable=False, default="")
    issue_type    = Column(String(50),   nullable=False)
    description   = Column(Text,         nullable=False)
    user_id       = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    user_name     = Column(String(255),  nullable=False, default="")
    user_email    = Column(String(255),  nullable=False, default="")
    status        = Column(String(20),   nullable=False, default="open")
    created_at    = Column(DateTime,     default=datetime.utcnow)


class Article(Base):
    __tablename__ = "articles"

    id             = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title          = Column(String(500),  nullable=False)
    date           = Column(String(10),   nullable=False)
    category       = Column(String(100),  nullable=False, default="General")
    exam_type      = Column(String(20),   nullable=False, default="Both")
    summary        = Column(Text,         nullable=False, default="")
    what_happened  = Column(Text,         nullable=False, default="")
    why_important  = Column(Text,         nullable=False, default="")
    exam_relevance = Column(JSONB,        nullable=False, default=list)
    key_facts      = Column(JSONB,        nullable=False, default=list)
    practice_q     = Column(JSONB,        nullable=True)
    source_name    = Column(String(255),  nullable=False, default="")
    source_url     = Column(String(500),  nullable=False, default="")
    status         = Column(String(20),   nullable=False, default="draft")
    created_at     = Column(DateTime,     default=datetime.utcnow)
    updated_at     = Column(DateTime,     default=datetime.utcnow, onupdate=datetime.utcnow)


class PYQPaper(Base):
    __tablename__ = "pyq_papers"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    exam_id    = Column(String(10),   nullable=False, index=True)
    stage      = Column(String(20),   nullable=False)          # 'prelims' | 'mains'
    year       = Column(String(10),   nullable=False)
    name       = Column(String(300),  nullable=False)
    lang       = Column(JSONB,        nullable=False, default=list)
    source     = Column(String(50),   nullable=False, default='kpsc')
    url        = Column(String(1000), nullable=False)
    download   = Column(Boolean,      nullable=False, default=False)
    note       = Column(Text,         nullable=True)
    status     = Column(String(20),   nullable=False, default='draft')
    created_at = Column(DateTime,     default=datetime.utcnow)


class DynamicExam(Base):
    __tablename__ = "dynamic_exams"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name       = Column(String(200), nullable=False)
    slug       = Column(String(50),  nullable=False, unique=True, index=True)
    status     = Column(String(20),  nullable=False, default='draft')
    created_at = Column(DateTime,    default=datetime.utcnow)


class DynamicSubject(Base):
    __tablename__ = "dynamic_subjects"

    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    exam_id    = Column(String(100), nullable=False, index=True)
    name       = Column(String(200), nullable=False)
    slug       = Column(String(50),  nullable=False)
    status     = Column(String(20),  nullable=False, default='draft')
    created_at = Column(DateTime,    default=datetime.utcnow)
