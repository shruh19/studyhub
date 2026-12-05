from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
from models import Base
from routes.auth_routes     import router as auth_router
from routes.notes_routes    import router as notes_router
from routes.sections_routes import router as sections_router

# Create all tables on startup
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


@app.get("/")
def health():
    return {"status": "ok", "service": "StudyHub API v2"}
