import pytest
from app.services.ai.factory import LLMProviderFactory
from app.services.ai.openai_provider import OpenAIProvider
from app.services.ai.gemini_provider import GeminiProvider
from app.services.ai.ollama_provider import OllamaProvider

def test_llm_factory_routing():
    p1 = LLMProviderFactory.get_provider("gpt-4o")
    assert isinstance(p1, OpenAIProvider)

    p2 = LLMProviderFactory.get_provider("gemini-1.5-pro")
    assert isinstance(p2, GeminiProvider)

    p3 = LLMProviderFactory.get_provider("gxous-ollama-llama3")
    assert isinstance(p3, OllamaProvider)

def test_token_counting():
    p = LLMProviderFactory.get_provider("gpt-4o-mini")
    count = p.count_tokens("Hello world, this is a test prompt for GXOUS AI engine.")
    assert count > 0
