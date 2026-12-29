from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func
from sqlalchemy.orm import Session

from rate_limit import enforce_login_rate_limit

from auth import (
    create_access_token,
    get_current_user,
    home_redirect,
    normalize_role,
    serialize_user,
    verify_password,
)
from database import get_db
from models.models import User
from schemas.user_schema import LoginRequest

router = APIRouter(tags=["Auth"])


def find_user_by_email(db: Session, email: str) -> User | None:
    normalized_email = (email or "").strip().lower()
    if not normalized_email:
        return None
    return (
        db.query(User)
        .filter(func.lower(func.trim(User.email)) == normalized_email)
        .first()
    )


def authenticate_user(payload: LoginRequest, db: Session) -> User:
    # Email dinormalisasi (strip + lowercase); password hanya diterima jika
    # tersimpan sebagai hash bcrypt.
    password = payload.password or ""
    user = find_user_by_email(db, payload.email)

    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Email atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if str(user.status or "").strip().lower() != "aktif":
        raise HTTPException(status_code=403, detail="Akun tidak aktif")

    return user


def build_login_response(user: User) -> dict:
    role = normalize_role(user.role)
    token = create_access_token(user)
    user_data = serialize_user(user)

    return {
        "message": "Login berhasil",
        "access_token": token,
        "token": token,
        "token_type": "bearer",
        "role": role,
        "redirect": home_redirect(role),
        "user": user_data,
    }


@router.post(
    "/login",
    operation_id="login",
    summary="Login user (admin/nasabah)",
)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    enforce_login_rate_limit(request, payload.email)
    user = authenticate_user(payload, db)
    return build_login_response(user)


# Alias tetap dipertahankan untuk kompatibilitas klien lama, tetapi tidak
# ditampilkan berulang di Swagger agar operation_id unik dan dokumentasi rapi.
@router.post(
    "/users/login",
    include_in_schema=False,
    operation_id="login_users_alias",
)
def login_users_alias(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    enforce_login_rate_limit(request, payload.email)
    user = authenticate_user(payload, db)
    return build_login_response(user)


@router.post(
    "/auth/login",
    include_in_schema=False,
    operation_id="login_auth_alias",
)
def login_auth_alias(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    enforce_login_rate_limit(request, payload.email)
    user = authenticate_user(payload, db)
    return build_login_response(user)


@router.get(
    "/auth/me",
    include_in_schema=False,
    operation_id="get_auth_me_alias",
)
def get_auth_me(current_user: User = Depends(get_current_user)):
    user_data = serialize_user(current_user)
    return {
        "message": "Data profil berhasil diambil",
        "data": user_data,
        "user": user_data,
    }
