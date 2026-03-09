from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.core.data import get_db
from backend.models.item import Item
from backend.services.stock_service import compute_status
from backend.deps import auth_required

router = APIRouter()

@router.get("/")
def list_items(db: Session = Depends(get_db), _: dict = Depends(auth_required)):
    items = db.query(Item).all()
    return [
        {
            "id": i.id,
            "item_name": i.item_name,
            "category": i.category,
            "price": i.price,
            "vendor": i.vendor,
            "quantity": i.quantity,
            "status": compute_status(i.quantity),
        }
        for i in items
    ]
