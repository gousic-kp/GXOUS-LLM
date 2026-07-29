import os
import uuid
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings

os.environ["ANONYMIZED_TELEMETRY"] = "False"

# Patch ChromaDB internal telemetry to prevent capture() argument mismatch exception
try:
    import chromadb.telemetry.product.posthog as posthog_telemetry
    posthog_telemetry.Posthog.capture = lambda *args, **kwargs: None
except Exception:
    pass

try:
    import chromadb.telemetry as base_telemetry
    if hasattr(base_telemetry, "ServerEventsLogger"):
        base_telemetry.ServerEventsLogger.capture = lambda *args, **kwargs: None
except Exception:
    pass

from app.core.config import settings
from app.core.logging import logger

class VectorStoreService:
    def __init__(self, collection_name: str = "gxous_rag_docs"):
        self.collection_name = collection_name
        chroma_settings = ChromaSettings(anonymized_telemetry=False)
        try:
            self.client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIRECTORY, settings=chroma_settings)
            self.collection = self.client.get_or_create_collection(name=self.collection_name)
            logger.info("chromadb_connected", collection=self.collection_name)
        except Exception as e:
            logger.warning("chromadb_in_memory_fallback", error=str(e))
            self.client = chromadb.Client(settings=chroma_settings)
            self.collection = self.client.get_or_create_collection(name=self.collection_name)

    def add_documents(
        self,
        chunks: List[str],
        metadatas: List[Dict[str, Any]],
        ids: Optional[List[str]] = None
    ) -> List[str]:
        if not ids:
            ids = [str(uuid.uuid4()) for _ in chunks]

        self.collection.add(
            documents=chunks,
            metadatas=metadatas,
            ids=ids
        )
        logger.info("rag_documents_indexed", count=len(chunks))
        return ids

    def search_similar(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        results = self.collection.query(
            query_texts=[query],
            n_results=top_k
        )

        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        formatted = []
        for doc, meta, dist in zip(documents, metadatas, distances if distances else [0]*len(documents)):
            formatted.append({
                "content": doc,
                "metadata": meta,
                "distance": dist
            })

        return formatted

vector_store = VectorStoreService()
