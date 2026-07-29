import os
import sys
import asyncio

backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
sys.path.insert(0, backend_dir)

from app.services.ai.factory import LLMProviderFactory
from app.services.rag.vector_store import vector_store

async def ask(question: str, model_name: str = "gpt-4o-mini"):
    print(f"\n==================================================")
    print(f"QUESTION: {question}")
    print(f"==================================================")

    # Search RAG Vector Store (ChromaDB)
    similar_docs = vector_store.search_similar(question, top_k=1)
    system_prompt = None
    if similar_docs and len(similar_docs) > 0 and similar_docs[0].get("content"):
        rag_content = similar_docs[0]["content"]
        print(f"\n[ChromaDB RAG Match Found]:\n{rag_content}\n")
        system_prompt = f"Knowledge Base Context:\n{rag_content}"

    provider = LLMProviderFactory.get_provider(model_name)
    tokens = []
    async for chunk in provider.generate_stream(prompt=question, system_prompt=system_prompt):
        tokens.append(chunk.token)

    full_answer = "".join(tokens)
    print(f"[LLM Generated Response]:\n{full_answer}")
    return full_answer

if __name__ == "__main__":
    q = " ".join(sys.argv[1:]).strip() if len(sys.argv) > 1 else "What is GXOUS AI Studio?"
    if not q or q == "\\":
        q = "What is GXOUS AI Studio?"
    asyncio.run(ask(q))
