from sqlalchemy.orm import Session
from backend.models.item import Item

def compute_status(quantity: int) -> str:
    if quantity <= 0:
        return "OUT_OF_STOCK"
    if quantity <= 5:
        return "LOW_STOCK"
    return "AVAILABLE"

def get_item_or_404(db: Session, item_id: int) -> Item:
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise ValueError("Item not found")
    return item

def update_stock(db: Session, item_id: int, operation: str, amount: int) -> Item:
    item = get_item_or_404(db, item_id)
    if amount < 0:
        raise ValueError("Quantity must be positive")
    if operation == "set":
        item.quantity = amount
    elif operation == "add":
        item.quantity += amount
    elif operation == "subtract":
        item.quantity -= amount
    else:
        raise ValueError("Invalid operation")
    if item.quantity < 0:
        raise ValueError("Resulting quantity cannot be negative")
    db.commit()
    db.refresh(item)
    return item
