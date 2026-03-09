from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.core.data import get_db
from backend.models.item import Item
from backend.models.schemas import ItemCreate, ItemOut
from backend.services.stock_service import compute_status
from backend.deps import admin_required

router = APIRouter()

@router.post("/", response_model=ItemOut, status_code=201)
def create_item(payload: ItemCreate, db: Session = Depends(get_db), _: dict = Depends(admin_required)):
    item = Item(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return {
        **payload.model_dump(),
        "id": item.id,
        "status": compute_status(item.quantity),
    }
