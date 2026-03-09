from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.core.data import get_db
from backend.models.schemas import StockUpdate
from backend.services.stock_service import update_stock, compute_status
from backend.deps import admin_required

router = APIRouter()

@router.post("/{item_id}/stock")
def modify_stock(item_id: int, payload: StockUpdate, db: Session = Depends(get_db), _: dict = Depends(admin_required)):
    try:
        item = update_stock(db, item_id, payload.operation, payload.quantity)
        return {
            "id": item.id,
            "item_name": item.item_name,
            "category": item.category,
            "price": item.price,
            "vendor": item.vendor,
            "quantity": item.quantity,
            "status": compute_status(item.quantity),
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
