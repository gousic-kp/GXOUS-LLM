import tiktoken
from typing import AsyncGenerator, Dict, Any, List, Optional
from openai import AsyncOpenAI
from app.services.ai.base import BaseLLMProvider, LLMResponseChunk
from app.core.config import settings
from app.core.logging import logger

class OpenAIProvider(BaseLLMProvider):
    def __init__(self, model_name: str = "gpt-4o-mini"):
        self.model_name = model_name
        self.api_key = settings.OPENAI_API_KEY
        self.client = AsyncOpenAI(api_key=self.api_key) if self.api_key else None
        try:
            self.tokenizer = tiktoken.encoding_for_model(model_name)
        except Exception:
            self.tokenizer = tiktoken.get_encoding("cl100k_base")

    def count_tokens(self, text: str) -> int:
        return len(self.tokenizer.encode(text))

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
                reply = f"**Question:** {prompt}\n\n*Note: To connect to live OpenAI completions for `{self.model_name}`, please set `OPENAI_API_KEY` in `backend/.env`.*"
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
            yield LLMResponseChunk(
                token="",
                finish_reason="stop",
                prompt_tokens=len(prompt.split()),
                completion_tokens=total,
                total_tokens=len(prompt.split()) + total
            )
            return

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        if chat_history:
            messages.extend(chat_history)
        messages.append({"role": "user", "content": prompt})

        try:
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True,
            )

            prompt_token_count = sum(self.count_tokens(m["content"]) for m in messages)
            completion_tokens = 0

            async for chunk in response:
                delta = chunk.choices[0].delta.content if chunk.choices else ""
                if delta:
                    completion_tokens += self.count_tokens(delta)
                    yield LLMResponseChunk(
                        token=delta,
                        prompt_tokens=prompt_token_count,
                        completion_tokens=completion_tokens,
                        total_tokens=prompt_token_count + completion_tokens
                    )

            yield LLMResponseChunk(
                token="",
                finish_reason="stop",
                prompt_tokens=prompt_token_count,
                completion_tokens=completion_tokens,
                total_tokens=prompt_token_count + completion_tokens
            )

        except Exception as e:
            logger.error("openai_stream_error", error=str(e))
            yield LLMResponseChunk(
                token=f"\n[OpenAI API Error: {str(e)}]",
                finish_reason="error"
            )
