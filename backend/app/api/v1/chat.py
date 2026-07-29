from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.user import User
from app.models.chat import Conversation, Message
from app.schemas.chat import (
    ConversationCreate,
    ConversationResponse,
    MessageCreate,
    MessageResponse,
)
from app.core.logging import logger

router = APIRouter(prefix="/chats", tags=["Conversations"])

# Fallback auth helper for demonstration / dev
async def get_current_user_optional(db: AsyncSession = Depends(get_db)) -> User:
    result = await db.execute(select(User))
    user = result.scalars().first()
    if not user:
        # Create a default guest user if no users exist yet
        from app.core.security import get_password_hash
        user = User(
            email="guest@gxous.ai",
            username="guest",
            hashed_password=get_password_hash("guest123"),
            full_name="Guest User",
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    return user

@router.get("", response_model=List[ConversationResponse])
async def list_conversations(
    current_user: User = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
    )
    conversations = result.scalars().all()
    return conversations

@router.post("", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation(
    data: ConversationCreate,
    current_user: User = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    conversation = Conversation(
        user_id=current_user.id,
        title=data.title or "New Conversation",
        model_name=data.model_name or "gpt-4o-mini",
        system_prompt=data.system_prompt,
    )
    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)
    logger.info("conversation_created", id=conversation.id, user_id=current_user.id)
    return conversation

@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    )
    conversation = result.scalars().first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation

@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    )
    conversation = result.scalars().first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    await db.delete(conversation)
    await db.commit()
    logger.info("conversation_deleted", id=conversation_id)
    return None
