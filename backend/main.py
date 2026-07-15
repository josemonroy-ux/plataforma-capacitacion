"""
Capacitación LMS — FastAPI Application
Entry point for the backend API server.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, SessionLocal
from routers import auth, users, courses, paths, assignments, progress
from seed import seed_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables and seed data on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Capacitación LMS",
    description="Plataforma interna de Onboarding y Capacitación",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ───────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(courses.router)
app.include_router(paths.router)
app.include_router(assignments.router)
app.include_router(progress.router)


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Capacitación LMS API",
        "docs": "/docs",
        "version": "1.0.0",
    }
