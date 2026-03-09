from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
import os

from backend.core.data import get_db
from backend.models.user import User
from backend.models.schemas import RegisterIn, LoginIn, TokenOut, AdminBootstrapIn
from backend.auth.password import hash_password, verify_password
from backend.auth.security import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])

# Helpers

def _admin_exists(db: Session) -> bool:
    return db.query(User).filter(func.lower(User.role) == "admin").first() is not None

def _require_setup_token(header_value: Optional[str]) -> None:
    admin_setup_token = os.getenv("ADMIN_SETUP_TOKEN")
    if not admin_setup_token:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ADMIN_SETUP_TOKEN is not configured on the server",
        )
    if header_value != admin_setup_token:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid X-ADMIN-SETUP-TOKEN",
        )

def _normalize_email(email: str) -> str:
    return email.strip().lower()

# Public: Register
@router.post("/register", response_model=TokenOut, summary="Register a normal user")
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    email = _normalize_email(payload.email)
    existing = db.query(User).filter(func.lower(User.email) == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(name=payload.name, email=email, password_hash=hash_password(payload.password), role="user")
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": user.email, "role": user.role})
    return TokenOut(access_token=token, role=user.role)

# Public: User Login (no setup key)
@router.post("/login", response_model=TokenOut, summary="User login (non-admin)")
def user_login(payload: LoginIn, db: Session = Depends(get_db)):
    email = _normalize_email(payload.email)
    user = db.query(User).filter(func.lower(User.email) == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.role == "admin":
        # Enforce separation: admin must use admin login which requires the setup key
        raise HTTPException(
            status_code=403,
            detail="Admin must use /auth/admin/login with X-ADMIN-SETUP-TOKEN",
        )
    token = create_access_token({"sub": user.email, "role": user.role})
    return TokenOut(access_token=token, role=user.role)

# Admin: Login (requires setup key)
@router.post(
    "/admin/login",
    response_model=TokenOut,
    summary="Admin login (requires X-ADMIN-SETUP-TOKEN header)",
)
def admin_login(
    payload: LoginIn,
    db: Session = Depends(get_db),
    admin_setup_token: Optional[str] = Header(default=None, alias="X-ADMIN-SETUP-TOKEN"),
):
    _require_setup_token(admin_setup_token)
    email = _normalize_email(payload.email)
    user = db.query(User).filter(func.lower(User.email) == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Not an admin account")
    token = create_access_token({"sub": user.email, "role": user.role})
    return TokenOut(access_token=token, role=user.role)

# Admin: Bootstrap (always requires setup key)
@router.post("/admin/bootstrap", summary="Create the first admin (protected by setup key)")
def admin_bootstrap(
    payload: AdminBootstrapIn,
    db: Session = Depends(get_db),
    admin_setup_token: Optional[str] = Header(default=None, alias="X-ADMIN-SETUP-TOKEN"),
):
    _require_setup_token(admin_setup_token)
    if _admin_exists(db):
        raise HTTPException(status_code=409, detail="Admin already exists")
    email = _normalize_email(payload.email)
    admin = User(email=email, password_hash=hash_password(payload.password), role="admin")
    db.add(admin)
    db.commit()
    db.refresh(admin)
    token = create_access_token({"sub": admin.email, "role": admin.role})
    return TokenOut(access_token=token, role=admin.role)
