from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from auth import get_current_user, normalize_role, require_admin
from database import get_db
from models.models import User, WasteType, Transaction, TransactionItem
from schemas.transaction_schema import TransactionCreate

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("/")
def get_transactions(
    limit: int = Query(default=1000, ge=1, le=1000),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Transaction)
    if normalize_role(current_user.role) != "admin":
        query = query.filter(Transaction.user_id == current_user.id)

    transactions = (
        query
        .order_by(Transaction.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    data = []

    for trx in transactions:
        user = db.query(User).filter(User.id == trx.user_id).first()

        items = db.query(TransactionItem).filter(
            TransactionItem.transaction_id == trx.id
        ).all()

        item_data = []

        for item in items:
            waste = db.query(WasteType).filter(
                WasteType.id == item.waste_type_id
            ).first()

            item_data.append({
                "id": item.id,
                "waste_type_id": item.waste_type_id,
                "waste_name": waste.name if waste else "-",
                "weight": float(item.weight),
                "purchase_price": item.purchase_price,
                "selling_price": item.selling_price,
                "subtotal": item.subtotal,
                "profit": item.profit,
            })

        data.append({
            "id": trx.id,
            "user_id": trx.user_id,
            "user_name": user.name if user else "-",
            "total_weight": float(trx.total_weight),
            "total_amount": trx.total_amount,
            "status": trx.status,
            "notes": trx.notes,
            "created_at": trx.created_at,
            "items": item_data,
        })

    return {
        "message": "Data transaksi berhasil diambil",
        "data": data,
    }


@router.post("/")
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == transaction.user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="Nasabah tidak ditemukan")

    if not transaction.items:
        raise HTTPException(status_code=400, detail="Item sampah tidak boleh kosong")

    total_weight = 0
    total_amount = 0
    total_profit = 0
    prepared_items = []

    for item in transaction.items:
        waste = db.query(WasteType).filter(
            WasteType.id == item.waste_type_id
        ).first()

        if not waste:
            raise HTTPException(
                status_code=404,
                detail=f"Jenis sampah dengan ID {item.waste_type_id} tidak ditemukan"
            )

        weight = float(item.weight)

        if weight <= 0:
            raise HTTPException(
                status_code=400,
                detail="Berat sampah harus lebih dari 0"
            )

        purchase_price = waste.purchase_price or waste.price_per_kg or 0
        selling_price = waste.selling_price or 0

        subtotal = int(weight * purchase_price)
        profit = int(weight * (selling_price - purchase_price))

        total_weight += weight
        total_amount += subtotal
        total_profit += profit

        prepared_items.append({
            "waste_type_id": waste.id,
            "weight": weight,
            "purchase_price": purchase_price,
            "selling_price": selling_price,
            "price_per_kg": purchase_price,
            "subtotal": subtotal,
            "profit": profit,
        })

    new_transaction = Transaction(
        user_id=transaction.user_id,
        total_weight=total_weight,
        total_amount=total_amount,
        notes=transaction.notes,
        status="berhasil",
    )

    try:
        db.add(new_transaction)
        db.flush()

        for item in prepared_items:
            new_item = TransactionItem(
                transaction_id=new_transaction.id,
                waste_type_id=item["waste_type_id"],
                weight=item["weight"],
                price_per_kg=item["price_per_kg"],
                purchase_price=item["purchase_price"],
                selling_price=item["selling_price"],
                subtotal=item["subtotal"],
                profit=item["profit"],
            )

            db.add(new_item)

        db.commit()
        db.refresh(new_transaction)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Terjadi kesalahan pada server",
        )

    return {
        "message": "Transaksi setor sampah berhasil disimpan",
        "data": {
            "id": new_transaction.id,
            "user_id": new_transaction.user_id,
            "total_weight": total_weight,
            "total_amount": total_amount,
            "total_profit": total_profit,
            "status": new_transaction.status,
            "notes": new_transaction.notes,
            "items": prepared_items,
        },
    }