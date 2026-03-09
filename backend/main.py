from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.core.data import Base, engine
from backend.routes.items.router import router as items_router
from backend.models import user, item  # ensure models imported
from backend.auth.router import router as auth_router
import os

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Vendor Management API")
app.include_router(auth_router)

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(items_router)

@app.get("/health")
def root():
    return {"status": "ok"}

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
