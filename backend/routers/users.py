from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from auth import (
    get_current_user,
    hash_password,
    normalize_role,
    require_admin,
    serialize_user,
)
from database import get_db
from models.models import User
from rate_limit import enforce_register_rate_limit
from schemas.user_schema import UserCreate, UserUpdate

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/")
def get_users(
    limit: int = Query(default=1000, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    users = (
        db.query(User)
        .order_by(User.id.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    result = [serialize_user(user) for user in users]

    return {
        "message": "Data users berhasil diambil",
        "data": result,
    }


@router.get("/nasabah")
def get_nasabah(
    limit: int = Query(default=1000, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    users = (
        db.query(User)
        .filter(func.lower(User.role) == "nasabah")
        .order_by(User.id.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    result = [serialize_user(user) for user in users]

    return {
        "message": "Data nasabah berhasil diambil",
        "data": result,
    }


@router.get("/me")
def get_my_profile(current_user: User = Depends(get_current_user)):
    user_data = serialize_user(current_user)

    return {
        "message": "Data profil berhasil diambil",
        "data": user_data,
        "user": user_data,
    }


@router.post("/")
def create_user(
    user: UserCreate,
    request: Request,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    enforce_register_rate_limit(request)

    try:
        new_user = User(
            name=user.name,
            email=user.email,
            password_hash=hash_password(user.password_hash),
            phone=user.phone,
            address=user.address,
            role=normalize_role(user.role),
            status=user.status,
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {
            "message": "User berhasil ditambahkan",
            "data": serialize_user(new_user),
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email sudah terdaftar",
        )

    except ValueError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Data user tidak valid",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )


@router.put("/{user_id}")
def update_user(
    user_id: int,
    user: UserUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_user = db.query(User).filter(User.id == user_id).first()

    if not existing_user:
        raise HTTPException(
            status_code=404,
            detail="User tidak ditemukan",
        )

    existing_user.name = user.name
    existing_user.email = user.email
    existing_user.phone = user.phone
    existing_user.address = user.address
    existing_user.role = normalize_role(user.role)
    existing_user.status = user.status

    try:
        db.commit()
        db.refresh(existing_user)

        return {
            "message": "User berhasil diperbarui",
            "data": serialize_user(existing_user),
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email sudah digunakan oleh user lain",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_user = db.query(User).filter(User.id == user_id).first()

    if not existing_user:
        raise HTTPException(
            status_code=404,
            detail="User tidak ditemukan",
        )

    try:
        db.delete(existing_user)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "User berhasil dihapus",
        "deleted_id": user_id,
    }
