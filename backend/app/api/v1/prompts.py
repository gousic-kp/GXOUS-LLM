from typing import List
from fastapi import APIRouter
from app.services.ai.prompts import PROMPT_TEMPLATES, PromptTemplate

router = APIRouter(prefix="/prompts", tags=["Prompt Templates"])

@router.get("", response_model=List[PromptTemplate])
async def list_prompt_templates():
    return PROMPT_TEMPLATES
