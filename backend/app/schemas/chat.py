from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MessageCreate(BaseModel):
    conversation_id: Optional[str] = None
    role: str = "user"
    content: str
    model_name: Optional[str] = "gpt-4o-mini"
    attachments: Optional[List[str]] = []

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    latency_ms: float = 0.0
    attachments: List[str] = []
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"
    model_name: Optional[str] = "gpt-4o-mini"
    system_prompt: Optional[str] = None

class ConversationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    model_name: str
    system_prompt: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []

    class Config:
        from_attributes = True

class StreamChunkPayload(BaseModel):
    conversation_id: str
    message_id: str
    token: str
    finish_reason: Optional[str] = None
    prompt_tokens: Optional[int] = None
    completion_tokens: Optional[int] = None
    total_tokens: Optional[int] = None
