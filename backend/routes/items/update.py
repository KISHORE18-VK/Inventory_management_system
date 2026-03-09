from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.core.data import get_db
from backend.models.item import Item
from backend.models.schemas import ItemBase
from backend.services.stock_service import compute_status
from backend.deps import admin_required

router = APIRouter()

@router.put("/{item_id}")
def update_item(item_id: int, payload: ItemBase, db: Session = Depends(get_db), _: dict = Depends(admin_required)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.item_name = payload.item_name
    item.category = payload.category
    item.price = payload.price
    item.vendor = payload.vendor
    db.commit()
    db.refresh(item)
    return {
        "id": item.id,
        "item_name": item.item_name,
        "category": item.category,
        "price": item.price,
        "quantity": item.quantity,
        "vendor": item.vendor,
        "status": compute_status(item.quantity),
    }
