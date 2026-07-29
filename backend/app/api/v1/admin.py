from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.user import User
from app.models.chat import Conversation, Message
from app.services.metrics import metrics_service

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

@router.get("/metrics")
async def get_admin_metrics():
    telemetry = metrics_service.get_system_telemetry()
    return telemetry

@router.get("/users")
async def list_all_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User))
    users = result.scalars().all()
    return users

@router.post("/users/{user_id}/toggle-suspend")
async def toggle_suspend_user(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_suspended = not user.is_suspended
    await db.commit()
    return {"user_id": user_id, "is_suspended": user.is_suspended}
