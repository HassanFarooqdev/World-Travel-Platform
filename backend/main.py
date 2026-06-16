from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.database import engine, Base

# Import all models to register them
from app.models import user, tour, booking, payment

# Import routers
from app.api import auth, users, tours, bookings, payments, admin, chatbot

# On Vercel the filesystem is read-only except /tmp, and /tmp doesn't
# persist between invocations. Uploaded files won't survive there, but
# at minimum the app must not crash trying to write to disk.
IS_SERVERLESS = bool(os.environ.get("VERCEL"))
if IS_SERVERLESS and not os.path.isabs(settings.UPLOAD_DIR):
    settings.UPLOAD_DIR = os.path.join("/tmp", settings.UPLOAD_DIR)

try:
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "tours"), exist_ok=True)
    os.makedirs(os.path.join(settings.UPLOAD_DIR, "avatars"), exist_ok=True)
except OSError:
    pass

# Create all tables. A bad DATABASE_URL must not take down the whole
# function on every cold start - log it and let requests that touch
# the DB fail individually instead.
try:
    Base.metadata.create_all(bind=engine)
except Exception as exc:
    print(f"[startup] failed to create tables: {exc}")

app = FastAPI(
    title=settings.APP_NAME,
    description="Complete Travel and Tour Management System API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for uploads
if os.path.isdir(settings.UPLOAD_DIR):
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(tours.router, prefix="/api/v1")
app.include_router(bookings.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(chatbot.router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "message": "Welcome to TravelWorld API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy", "app": settings.APP_NAME}
