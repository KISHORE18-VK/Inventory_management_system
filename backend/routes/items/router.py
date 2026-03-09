from fastapi import APIRouter
from backend.routes.items import create, read, update, delete, stock

router = APIRouter(prefix="/items", tags=["items"])
router.include_router(create.router)
router.include_router(read.router)
router.include_router(update.router)
router.include_router(delete.router)
router.include_router(stock.router)
