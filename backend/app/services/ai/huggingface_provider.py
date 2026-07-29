import httpx
from typing import AsyncGenerator, Dict, Any, List, Optional
from app.services.ai.base import BaseLLMProvider, LLMResponseChunk
from app.core.config import settings
from app.core.logging import logger

class HuggingFaceProvider(BaseLLMProvider):
    def __init__(self, model_name: str = "mistralai/Mistral-7B-Instruct-v0.2"):
        self.model_name = model_name
        self.api_key = settings.HUGGINGFACE_API_KEY
        self.api_url = f"https://api-inference.huggingface.co/models/{model_name}"

    def count_tokens(self, text: str) -> int:
        return len(text.split()) * 4 // 3

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        chat_history: Optional[List[Dict[str, str]]] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> AsyncGenerator[LLMResponseChunk, None]:
        if not self.api_key:
            yield LLMResponseChunk(
                token="[Error: HuggingFace API Key is missing. Please set HUGGINGFACE_API_KEY in backend settings or .env file.]",
                finish_reason="config_error"
            )
            return

        headers = {"Authorization": f"Bearer {self.api_key}"}
        payload = {
            "inputs": prompt,
            "parameters": {
                "max_new_tokens": max_tokens,
                "temperature": temperature,
                "return_full_text": False
            }
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(self.api_url, headers=headers, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    generated_text = data[0].get("generated_text", "") if isinstance(data, list) else ""
                    # Stream tokens in small chunks
                    for i in range(0, len(generated_text), 4):
                        yield LLMResponseChunk(token=generated_text[i:i+4])
                    yield LLMResponseChunk(token="", finish_reason="stop")
                else:
                    yield LLMResponseChunk(
                        token=f"[HuggingFace API Error HTTP {response.status_code}: {response.text}]",
                        finish_reason="error"
                    )
        except Exception as e:
            logger.error("huggingface_stream_error", error=str(e))
            yield LLMResponseChunk(
                token=f"\n[HuggingFace Exception: {str(e)}]",
                finish_reason="error"
            )
