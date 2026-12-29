import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

BASE_DIR = Path(__file__).resolve().parent

# Muat .env dari folder backend lalu root project (tanpa menimpa env yang sudah ada).
load_dotenv(BASE_DIR / ".env")
load_dotenv(BASE_DIR.parent / ".env")

DATABASE_URL = (os.getenv("DATABASE_URL") or "").strip()
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL wajib diatur di environment/.env (contoh di backend/.env.example)."
    )
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL[len("postgres://"):]

# Untuk SQLite: izinkan akses lintas thread dan samakan path relatif terhadap
# folder backend agar app & scripts/reset_password.py menunjuk file yang sama.
engine_kwargs = {}
if DATABASE_URL.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}
    if DATABASE_URL.startswith("sqlite:///") and not DATABASE_URL.startswith("sqlite:////"):
        raw_path = DATABASE_URL[len("sqlite:///"):]
        if raw_path and raw_path != ":memory:" and not os.path.isabs(raw_path):
            DATABASE_URL = f"sqlite:///{(BASE_DIR / raw_path).as_posix()}"

engine = create_engine(DATABASE_URL, **engine_kwargs)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
