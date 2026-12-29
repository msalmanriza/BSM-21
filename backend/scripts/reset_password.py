#!/usr/bin/env python3
"""Reset password user berdasarkan email memakai helper hashing aplikasi."""

import argparse
import getpass
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy import func  # noqa: E402
from sqlalchemy.engine import make_url  # noqa: E402

from auth import hash_password  # noqa: E402
from database import DATABASE_URL, SessionLocal  # noqa: E402
from models.models import User  # noqa: E402


def masked_database_url() -> str:
    try:
        return make_url(DATABASE_URL).render_as_string(hide_password=True)
    except Exception:
        return "(DATABASE_URL tidak dapat ditampilkan)"


def reset_password(email: str, password: str) -> bool:
    email_normalized = email.strip().lower()
    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .filter(func.lower(func.trim(User.email)) == email_normalized)
            .first()
        )
        if user is None:
            print(
                f"User dengan email '{email}' tidak ditemukan.",
                file=sys.stderr,
            )
            return False

        user.password_hash = hash_password(password)
        db.commit()
        print(
            f"Password untuk {user.email} (role: {user.role}) berhasil direset."
        )
        return True
    except Exception as exc:
        db.rollback()
        print(f"Gagal mereset password: {exc}", file=sys.stderr)
        return False
    finally:
        db.close()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Reset password user Bank Sampah berdasarkan email."
    )
    parser.add_argument(
        "--email",
        required=True,
        help="Email user yang akan direset",
    )
    parser.add_argument(
        "--password",
        help="Password baru (jika tidak diisi akan diminta lewat prompt)",
    )
    args = parser.parse_args()

    password = args.password
    if password is None:
        password = getpass.getpass("Password baru: ")
        confirm = getpass.getpass("Konfirmasi password baru: ")
        if password != confirm:
            print("Password tidak sama.", file=sys.stderr)
            return 1

    if not password:
        print("Password tidak boleh kosong.", file=sys.stderr)
        return 1

    print(f"Database target: {masked_database_url()}")
    return 0 if reset_password(args.email, password) else 1


if __name__ == "__main__":
    raise SystemExit(main())
