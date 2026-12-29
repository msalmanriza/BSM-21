from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from auth import require_admin
from database import get_db
from models.models import User, WasteType
from schemas.waste_schema import WasteCreate, WasteUpdate

router = APIRouter(prefix="/waste-types", tags=["Waste Types"])


@router.get("/")
def get_waste_types(db: Session = Depends(get_db)):
    waste_types = db.query(WasteType).order_by(WasteType.id.asc()).all()

    data = []

    for item in waste_types:
        purchase_price = item.purchase_price or item.price_per_kg or 0
        selling_price = item.selling_price or 0

        data.append({
            "id": item.id,
            "name": item.name,
            "category": item.category,
            "price_per_kg": item.price_per_kg,
            "purchase_price": purchase_price,
            "selling_price": selling_price,
            "profit_per_kg": selling_price - purchase_price,
            "status": item.status,
        })

    return {
        "message": "Data jenis sampah berhasil diambil",
        "data": data,
    }


@router.post("/")
def create_waste_type(
    waste: WasteCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    purchase_price = waste.purchase_price or waste.price_per_kg
    selling_price = waste.selling_price or 0

    new_waste = WasteType(
        name=waste.name,
        category=waste.category,
        price_per_kg=waste.price_per_kg,
        purchase_price=purchase_price,
        selling_price=selling_price,
        status=waste.status,
    )

    try:
        db.add(new_waste)
        db.commit()
        db.refresh(new_waste)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Jenis sampah berhasil ditambahkan",
        "data": {
            "id": new_waste.id,
            "name": new_waste.name,
            "category": new_waste.category,
            "price_per_kg": new_waste.price_per_kg,
            "purchase_price": new_waste.purchase_price,
            "selling_price": new_waste.selling_price,
            "profit_per_kg": new_waste.selling_price - new_waste.purchase_price,
            "status": new_waste.status,
        },
    }


@router.put("/{waste_id}")
def update_waste_type(
    waste_id: int,
    waste: WasteUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_waste = db.query(WasteType).filter(WasteType.id == waste_id).first()

    if not existing_waste:
        raise HTTPException(status_code=404, detail="Jenis sampah tidak ditemukan")

    purchase_price = waste.purchase_price or waste.price_per_kg
    selling_price = waste.selling_price or 0

    existing_waste.name = waste.name
    existing_waste.category = waste.category
    existing_waste.price_per_kg = waste.price_per_kg
    existing_waste.purchase_price = purchase_price
    existing_waste.selling_price = selling_price
    existing_waste.status = waste.status

    try:
        db.commit()
        db.refresh(existing_waste)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Jenis sampah berhasil diperbarui",
        "data": {
            "id": existing_waste.id,
            "name": existing_waste.name,
            "category": existing_waste.category,
            "price_per_kg": existing_waste.price_per_kg,
            "purchase_price": existing_waste.purchase_price,
            "selling_price": existing_waste.selling_price,
            "profit_per_kg": existing_waste.selling_price - existing_waste.purchase_price,
            "status": existing_waste.status,
        },
    }


@router.delete("/{waste_id}")
def delete_waste_type(
    waste_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing_waste = db.query(WasteType).filter(WasteType.id == waste_id).first()

    if not existing_waste:
        raise HTTPException(status_code=404, detail="Jenis sampah tidak ditemukan")

    try:
        db.delete(existing_waste)
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Jenis sampah berhasil dihapus",
        "deleted_id": waste_id,
    }