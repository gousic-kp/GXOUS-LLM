import os
from typing import AsyncGenerator, Dict, Any, List, Optional
from app.services.ai.base import BaseLLMProvider, LLMResponseChunk
from app.core.logging import logger

class GGUFProvider(BaseLLMProvider):
    def __init__(self, model_path: str = "models/model.gguf"):
        self.model_path = model_path
        self.llama_model = None
        if os.path.exists(model_path):
            try:
                from llama_cpp import Llama
                self.llama_model = Llama(model_path=model_path, n_ctx=4096, verbose=False)
                logger.info("gguf_model_loaded", path=model_path)
            except Exception as e:
                logger.warning("gguf_llama_cpp_load_failed", error=str(e))

    def count_tokens(self, text: str) -> int:
        if self.llama_model:
            return len(self.llama_model.tokenize(text.encode("utf-8")))
        return len(text.split()) * 4 // 3

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        chat_history: Optional[List[Dict[str, str]]] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> AsyncGenerator[LLMResponseChunk, None]:
        if not self.llama_model:
            yield LLMResponseChunk(
                token=f"[GGUF Error: Local model file not found at '{self.model_path}' or `llama-cpp-python` binding not initialized. Place a valid .gguf model file in backend/models/.]",
                finish_reason="config_error"
            )
            return

        full_prompt = prompt
        if system_prompt:
            full_prompt = f"System: {system_prompt}\nUser: {prompt}\nAssistant:"

        try:
            stream = self.llama_model(
                prompt=full_prompt,
                max_tokens=max_tokens,
                temperature=temperature,
                stream=True
            )

            for chunk in stream:
                text_delta = chunk["choices"][0]["text"]
                if text_delta:
                    yield LLMResponseChunk(token=text_delta)

            yield LLMResponseChunk(token="", finish_reason="stop")

        except Exception as e:
            logger.error("gguf_stream_error", error=str(e))
            yield LLMResponseChunk(
                token=f"\n[GGUF Execution Error: {str(e)}]",
                finish_reason="error"
            )
