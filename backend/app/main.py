from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.session import engine, SessionLocal
from app.db import base  # noqa: F401  (registers all models on Base.metadata)
from app.db.session import Base
from app.services.vector_store import vector_store

from app.routers import auth, tasks, documents, search, analytics, activity_logs, users

app = FastAPI(title="AI-Powered Task & Knowledge Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", "http://127.0.0.1:5173",
        "http://localhost:5174", "http://127.0.0.1:5174",
        "http://localhost:5175", "http://127.0.0.1:5175",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tasks.router)
app.include_router(documents.router)
app.include_router(search.router)
app.include_router(analytics.router)
app.include_router(activity_logs.router)


@app.on_event("startup")
def on_startup():
    # Create tables if they don't exist yet
    Base.metadata.create_all(bind=engine)

    # Rebuild the semantic search index from whatever documents are already
    # in MySQL, so search works immediately after a restart.
    db = SessionLocal()
    try:
        vector_store.rebuild_index(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {"status": "ok", "service": "ai-task-knowledge-system"}
