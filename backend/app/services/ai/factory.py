from typing import Optional
from app.services.ai.base import BaseLLMProvider
from app.services.ai.openai_provider import OpenAIProvider
from app.services.ai.gemini_provider import GeminiProvider
from app.services.ai.ollama_provider import OllamaProvider
from app.services.ai.huggingface_provider import HuggingFaceProvider
from app.services.ai.gguf_provider import GGUFProvider
from app.core.logging import logger

class LLMProviderFactory:
    @staticmethod
    def get_provider(model_id: str) -> BaseLLMProvider:
        model_lower = model_id.lower()

        if "gguf" in model_lower:
            return GGUFProvider(model_path="models/model.gguf")

        elif "gpt" in model_lower or "openai" in model_lower:
            return OpenAIProvider(model_name=model_id if "gpt" in model_id else "gpt-4o-mini")

        elif "gemini" in model_lower:
            return GeminiProvider(model_name=model_id if "gemini" in model_id else "gemini-1.5-flash")

        elif "ollama" in model_lower or "llama" in model_lower:
            model_name = "llama3.1:latest" if "ollama" in model_lower else model_id
            return OllamaProvider(model_name=model_name)

        elif "hf" in model_lower or "mistral" in model_lower or "huggingface" in model_lower:
            return HuggingFaceProvider(model_name="mistralai/Mistral-7B-Instruct-v0.2")

        else:
            # Default fallback to OpenAI or Ollama
            logger.info("provider_fallback_triggered", model_id=model_id)
            return OpenAIProvider(model_name="gpt-4o-mini")
