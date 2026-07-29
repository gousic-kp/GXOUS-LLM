from typing import List
from fastapi import APIRouter, Depends
from pydantic import BaseModel

router = APIRouter(prefix="/models", tags=["AI Models"])

class ModelDescriptor(BaseModel):
    id: str
    name: str
    provider: str
    display_name: str
    description: str
    context_window: int
    is_available: bool

@router.get("", response_model=List[ModelDescriptor])
async def list_available_models():
    models = [
        ModelDescriptor(
            id="gxous-ollama-llama3",
            name="llama3.1:latest",
            provider="ollama",
            display_name="Ollama Llama 3.1 (Local)",
            description="Local high-performance LLM via Ollama engine",
            context_window=128000,
            is_available=True,
        ),
        ModelDescriptor(
            id="gpt-4o-mini",
            name="gpt-4o-mini",
            provider="openai",
            display_name="OpenAI GPT-4o Mini",
            description="Fast and intelligent lightweight model from OpenAI",
            context_window=128000,
            is_available=True,
        ),
        ModelDescriptor(
            id="gpt-4o",
            name="gpt-4o",
            provider="openai",
            display_name="OpenAI GPT-4o",
            description="Flagship multimodal model from OpenAI",
            context_window=128000,
            is_available=True,
        ),
        ModelDescriptor(
            id="gemini-1.5-pro",
            name="gemini-1.5-pro",
            provider="gemini",
            display_name="Google Gemini 1.5 Pro",
            description="Google flagship model with ultra-long context window",
            context_window=1000000,
            is_available=True,
        ),
        ModelDescriptor(
            id="gemini-1.5-flash",
            name="gemini-1.5-flash",
            provider="gemini",
            display_name="Google Gemini 1.5 Flash",
            description="High-speed low latency Google generative model",
            context_window=1000000,
            is_available=True,
        ),
        ModelDescriptor(
            id="hf-mistral-7b",
            name="mistralai/Mistral-7B-Instruct-v0.2",
            provider="huggingface",
            display_name="HuggingFace Mistral 7B",
            description="Hosted or local HuggingFace inference endpoint",
            context_window=32768,
            is_available=True,
        ),
    ]
    return models
