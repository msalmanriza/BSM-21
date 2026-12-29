import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path

import bcrypt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from database import get_db
from models.models import User

load_dotenv(Path(__file__).resolve().parent / ".env")
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

logger = logging.getLogger(__name__)

ALLOWED_JWT_ALGORITHMS = {"HS256"}
APP_ENV = (os.getenv("APP_ENV") or os.getenv("ENV") or "development").strip().lower()


def _load_secret_key() -> str:
    secret = (os.getenv("SECRET_KEY") or "").strip()
    if not secret:
        if APP_ENV in {"production", "prod"}:
            raise RuntimeError(
                "SECRET_KEY wajib diatur di environment untuk mode production."
            )
        # Tidak ada fallback hardcoded: gunakan secret acak per proses untuk dev.
        secret = secrets.token_urlsafe(64)
        logger.warning(
            "SECRET_KEY belum diatur; memakai secret acak sementara untuk development. "
            "Atur SECRET_KEY di .env agar token tetap valid setelah restart."
        )
    if len(secret) < 32:
        raise RuntimeError("SECRET_KEY minimal 32 karakter.")
    return secret


def _load_algorithm() -> str:
    algorithm = (os.getenv("JWT_ALGORITHM") or "HS256").strip().upper()
    if algorithm not in ALLOWED_JWT_ALGORITHMS:
        raise RuntimeError(
            f"JWT_ALGORITHM tidak didukung: {algorithm}. Gunakan HS256."
        )
    return algorithm


SECRET_KEY = _load_secret_key()
ALGORITHM = _load_algorithm()
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24))
)
if ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise RuntimeError("ACCESS_TOKEN_EXPIRE_MINUTES harus lebih dari 0.")

BCRYPT_PREFIXES = ("$2a$", "$2b$", "$2y$")

bearer_scheme = HTTPBearer(auto_error=False)


def normalize_role(role: str | None) -> str:
    return "admin" if str(role or "").strip().lower() == "admin" else "nasabah"


def home_redirect(role: str | None) -> str:
    return "/admin" if normalize_role(role) == "admin" else "/dashboard"


def _password_bytes(password: str) -> bytes:
    # bcrypt hanya memakai 72 byte pertama. Truncate eksplisit agar bcrypt >= 5
    # tidak melempar ValueError untuk password yang lebih panjang.
    return str(password).encode("utf-8")[:72]


def hash_password(password: str) -> str:
    if password is None:
        raise ValueError("Password tidak boleh kosong")
    return bcrypt.hashpw(_password_bytes(password), bcrypt.gensalt()).decode("utf-8")


def is_bcrypt_hash(value: str | None) -> bool:
    return isinstance(value, str) and value.startswith(BCRYPT_PREFIXES)


def verify_password(plain_password: str, stored_password: str | None) -> bool:
    if (
        not isinstance(plain_password, str)
        or not isinstance(stored_password, str)
        or not is_bcrypt_hash(stored_password)
    ):
        return False

    try:
        return bcrypt.checkpw(
            _password_bytes(plain_password),
            stored_password.encode("utf-8"),
        )
    except (ValueError, TypeError):
        return False


def create_access_token(user: User) -> str:
    now = datetime.now(timezone.utc)
    role = normalize_role(getattr(user, "role", None))
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict:
    return jwt.decode(
        token,
        SECRET_KEY,
        algorithms=[ALGORITHM],
        options={"require_sub": True, "require_exp": True, "require_iat": True},
    )


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "address": user.address,
        "role": normalize_role(getattr(user, "role", None)),
        "status": user.status,
    }


def _credentials_exception(
    detail: str = "Token tidak valid atau sudah kedaluwarsa",
) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or not credentials.credentials:
        raise _credentials_exception("Token autentikasi diperlukan")
    if (credentials.scheme or "").lower() != "bearer":
        raise _credentials_exception()

    try:
        payload = decode_access_token(credentials.credentials)
        user_id = int(payload.get("sub"))
    except (JWTError, TypeError, ValueError):
        raise _credentials_exception()

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise _credentials_exception()

    if str(user.status or "").strip().lower() != "aktif":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akun tidak aktif",
        )

    return user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if normalize_role(current_user.role) != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses ditolak: hanya admin",
        )
    return current_user
