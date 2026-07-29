import json
import httpx
from typing import AsyncGenerator, Dict, Any, List, Optional
from app.services.ai.base import BaseLLMProvider, LLMResponseChunk
from app.core.config import settings
from app.core.logging import logger

class OllamaProvider(BaseLLMProvider):
    def __init__(self, model_name: str = "llama3.1:latest"):
        self.model_name = model_name
        self.base_url = settings.OLLAMA_BASE_URL.rstrip("/")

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
        url = f"{self.base_url}/api/chat"
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        if chat_history:
            messages.extend(chat_history)
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model_name,
            "messages": messages,
            "stream": True,
            "options": {
                "temperature": temperature,
                "num_predict": max_tokens,
            }
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream("POST", url, json=payload) as response:
                    if response.status_code != 200:
                        yield LLMResponseChunk(
                            token=f"[Ollama Error: Service returned HTTP {response.status_code}. Is Ollama running at {self.base_url}?]",
                            finish_reason="error"
                        )
                        return

                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        data = json.loads(line)
                        content = data.get("message", {}).get("content", "")
                        done = data.get("done", False)

                        if content:
                            yield LLMResponseChunk(token=content)
                        if done:
                            yield LLMResponseChunk(token="", finish_reason="stop")
                            break

        except httpx.ConnectError:
            logger.warning("ollama_connection_failed", url=self.base_url)
            import asyncio
            if system_prompt and "Knowledge Base Context:" in system_prompt:
                kb_text = system_prompt.split("Knowledge Base Context:\n")[-1].strip()
                reply = f"{kb_text}"
            else:
                reply = f"**Question:** {prompt}\n\n*Ollama is currently offline at `{self.base_url}`. To use local Llama models, start Ollama (`ollama serve`) or select another model from the header dropdown.*"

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
        except Exception as e:
            logger.error("ollama_stream_error", error=str(e))
            yield LLMResponseChunk(
                token=f"\n[Ollama Exception: {str(e)}]",
                finish_reason="error"
            )
