from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
from models import Base
from routes.auth_routes     import router as auth_router
from routes.notes_routes    import router as notes_router
from routes.sections_routes import router as sections_router
from routes.articles_routes import router as articles_router
from routes.chapters_routes import router as chapters_router
from routes.pyq_routes      import router as pyq_router
from routes.feedback_routes import router as feedback_router
from routes.youtube_routes  import router as youtube_router
from routes.exam_routes     import router as exam_router
from routes.pending_routes  import router as pending_router
from routes.users_routes    import router as users_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="StudyHub API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router,     prefix="/auth",     tags=["Auth"])
app.include_router(notes_router,    prefix="/notes",    tags=["Notes"])
app.include_router(sections_router, prefix="/sections", tags=["Sections"])
app.include_router(articles_router, prefix="/articles", tags=["Articles"])
app.include_router(chapters_router, prefix="/chapters", tags=["Chapters"])
app.include_router(pyq_router,      prefix="/pyq",      tags=["PYQ"])
app.include_router(feedback_router, prefix="/feedback",  tags=["Feedback"])
app.include_router(youtube_router,  prefix="/youtube",   tags=["YouTube"])
app.include_router(exam_router,     prefix="/exams",     tags=["Exams"])
app.include_router(pending_router,  prefix="/pending",   tags=["Pending"])
app.include_router(users_router,    prefix="/users",     tags=["Users"])


@app.get("/")
def health():
    return {"status": "ok", "service": "StudyHub API v2"}
