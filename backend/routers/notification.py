from fastapi import APIRouter, Depends

from auth import require_admin
from models.models import User

router = APIRouter(
    prefix="/notification",
    tags=["Notification"],
)


@router.get("/")
def get_notifications(_: User = Depends(require_admin)):

    notifications = [
        {
            "id": 1,
            "title": "Setoran Baru",
            "message": "Salman menyetor 15 Kg Botol Plastik",
            "type": "success",
        },
        {
            "id": 2,
            "title": "Saldo Dicairkan",
            "message": "Faisal mencairkan saldo Rp150.000",
            "type": "info",
        },
    ]

    return {
        "total": len(notifications),
        "notifications": notifications,
    }
