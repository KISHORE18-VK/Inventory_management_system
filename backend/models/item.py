from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import validates
from backend.core.data import Base

class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    price = Column(Integer, nullable=False)
    quantity = Column(Integer, default=0)
    vendor = Column(String, nullable=False)

    @validates("quantity")
    def validate_quantity(self, key, value):
        if value < 0:
            raise ValueError("Quantity cannot be negative")
        return value
