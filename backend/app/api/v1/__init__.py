from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.chat import router as chat_router
from app.api.v1.models import router as models_router
from app.api.v1.admin import router as admin_router
from app.api.v1.rag import router as rag_router
from app.api.v1.prompts import router as prompts_router

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(auth_router)
api_v1_router.include_router(chat_router)
api_v1_router.include_router(models_router)
api_v1_router.include_router(admin_router)
api_v1_router.include_router(rag_router)
api_v1_router.include_router(prompts_router)
