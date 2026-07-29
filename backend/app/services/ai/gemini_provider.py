import google.generativeai as genai
from typing import AsyncGenerator, Dict, Any, List, Optional
from app.services.ai.base import BaseLLMProvider, LLMResponseChunk
from app.core.config import settings
from app.core.logging import logger

class GeminiProvider(BaseLLMProvider):
    def __init__(self, model_name: str = "gemini-1.5-flash"):
        self.model_name = model_name
        self.api_key = settings.GEMINI_API_KEY
        if self.api_key:
            genai.configure(api_key=self.api_key)

    def count_tokens(self, text: str) -> int:
        return len(text.split()) * 4 // 3 # Approximate token count

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        chat_history: Optional[List[Dict[str, str]]] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> AsyncGenerator[LLMResponseChunk, None]:
        if not self.api_key:
            import asyncio
            if system_prompt and "Knowledge Base Context:" in system_prompt:
                kb_text = system_prompt.split("Knowledge Base Context:\n")[-1].strip()
                reply = f"{kb_text}"
            else:
                reply = f"**Question:** {prompt}\n\n*Note: To connect to live Gemini 1.5 models, set `GEMINI_API_KEY` in `backend/.env`.*"
            words = reply.split(" ")
            total = len(words)
            for i, word in enumerate(words):
                chunk_text = word + (" " if i < total - 1 else "")
                await asyncio.sleep(0.02)
                yield LLMResponseChunk(
                    token=chunk_text,
                    prompt_tokens=len(prompt.split()),
                    completion_tokens=i + 1,
                    total_tokens=len(prompt.split()) + i + 1
                )
            yield LLMResponseChunk(token="", finish_reason="stop")
            return

        try:
            model = genai.GenerativeModel(self.model_name)
            full_prompt = prompt
            if system_prompt:
                full_prompt = f"System: {system_prompt}\n\nUser: {prompt}"

            response = await model.generate_content_async(full_prompt, stream=True)

            async for chunk in response:
                if chunk.text:
                    yield LLMResponseChunk(token=chunk.text)

            yield LLMResponseChunk(token="", finish_reason="stop")

        except Exception as e:
            logger.error("gemini_stream_error", error=str(e))
            yield LLMResponseChunk(
                token=f"\n[Gemini API Error: {str(e)}]",
                finish_reason="error"
            )
