from pydantic import BaseModel, EmailStr, Field

class ItemBase(BaseModel):
    item_name: str
    category: str
    price: int
    vendor: str

class ItemCreate(ItemBase):
    quantity: int

class ItemUpdate(ItemBase):
    pass

class StockUpdate(BaseModel):
    operation: str
    quantity: int

class ItemOut(ItemBase):
    id: int
    quantity: int
    status: str
    class Config:
        from_attributes = True

# Auth
class RegisterIn(BaseModel):
    name: str = Field(min_length=2)
    email: EmailStr
    password: str = Field(min_length=8)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str

class AdminBootstrapIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, description="Use a strong password")
