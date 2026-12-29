from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime

from auth import require_admin
from database import get_db
from models.models import (
    User,
    WasteType,
    Transaction,
    TransactionItem
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):

    total_users = db.query(User).count()

    total_transactions = db.query(Transaction).count()

    total_weight = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_weight),
                0
            )
        ).scalar()
    )

    total_balance = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_amount),
                0
            )
        ).scalar()
    )

    #PROFIT BANK SAMPAH

    PROFIT_PERCENTAGE = 0.20

    total_profit = total_balance * PROFIT_PERCENTAGE

    waste_chart = (
        db.query(
            WasteType.name,
            func.coalesce(
                func.sum(TransactionItem.weight),
                0
            ).label("weight")
        )
        .outerjoin(
            TransactionItem,
            WasteType.id == TransactionItem.waste_type_id
        )
        .group_by(
            WasteType.id,
            WasteType.name
        )
        .all()
    )

    monthly_chart = (
        db.query(
            extract("month", Transaction.created_at).label("month"),
            func.coalesce(
                func.sum(Transaction.total_weight),
                0
            ).label("weight")
        )
        .group_by(
            extract("month", Transaction.created_at)
        )
        .order_by(
            extract("month", Transaction.created_at)
        )
        .all()
    )

    recent_transactions = (
        db.query(
            Transaction.id.label("id"),
            User.name.label("user_name"),

            func.string_agg(
                WasteType.name,
                ", "
            ).label("waste_name"),

            Transaction.total_weight.label("total_weight"),
            Transaction.total_amount.label("total_amount"),
            Transaction.created_at.label("created_at")
        )
        .join(
            User,
            Transaction.user_id == User.id
        )
        .join(
            TransactionItem,
            Transaction.id == TransactionItem.transaction_id
        )
        .join(
            WasteType,
            TransactionItem.waste_type_id == WasteType.id
        )
        .group_by(
            Transaction.id,
            User.name,
            Transaction.total_weight,
            Transaction.total_amount,
            Transaction.created_at
        )
        .order_by(
            Transaction.created_at.desc()
        )
        .limit(10)
        .all()
    )

    ranking_users = (
        db.query(
            User.name.label("user_name"),
            func.count(Transaction.id).label("total_transactions"),
            func.coalesce(
                func.sum(Transaction.total_weight),
                0
            ).label("total_weight"),
            func.coalesce(
                func.sum(Transaction.total_amount),
                0
            ).label("total_balance")
        )
        .join(
            Transaction,
            Transaction.user_id == User.id
        )
        .group_by(
            User.id,
            User.name
        )
        .order_by(
            func.sum(Transaction.total_weight).desc()
        )
        .limit(5)
        .all()
    )

    month_names = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "Mei",
        "Jun",
        "Jul",
        "Ags",
        "Sep",
        "Okt",
        "Nov",
        "Des"
    ]

    monthly_data = []

    for i in range(1, 13):

        weight = 0

        for item in monthly_chart:

            if int(item.month) == i:
                weight = float(item.weight)

        monthly_data.append({
            "month": month_names[i - 1],
            "weight": weight
        })


    #Target Bulanan
    
    target_weight = 200

    current_month = datetime.now().month

    current_weight = monthly_data[current_month - 1]["weight"]

    progress_percent = (
        round((current_weight / target_weight) * 100, 1)
        if target_weight > 0
        else 0
    )

    return {

        "summary": {

            "total_users": total_users,
            "total_transactions": total_transactions,
            "total_weight": float(total_weight or 0),
            "total_balance": float(total_balance or 0),

            # KPI baru
            "total_profit": float(total_profit)

        },

        "waste_chart": [

            {
                "name": item.name,
                "weight": float(item.weight)
            }

            for item in waste_chart

        ],

        "monthly_chart": monthly_data,

        "monthly_target": {
            "target": target_weight,
            "current": current_weight,
            "percentage": progress_percent
        },

        "ranking_users": [
            {
                "user_name": item.user_name,
                "total_transactions": int(item.total_transactions),
                "total_weight": float(item.total_weight),
                "total_balance": int(item.total_balance) 
            }

            for item in ranking_users
        ],

        "recent_transactions": [
            {
                "id": trx.id,
                "user_name": trx.user_name,
                "waste_name": trx.waste_name,
                "weight": float(trx.total_weight),
                "amount": trx.total_amount,
                "date": trx.created_at
            }
            for trx in recent_transactions
        ]

    }