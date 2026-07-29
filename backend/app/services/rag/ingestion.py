import os
from typing import List, Dict, Any
from pypdf import PdfReader
from app.services.rag.vector_store import vector_store
from app.core.logging import logger

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i : i + chunk_size])
        if chunk.strip():
            chunks.append(chunk)
    return chunks

class DocumentIngestionService:
    @staticmethod
    async def process_file(file_bytes: bytes, filename: str) -> Dict[str, Any]:
        ext = os.path.splitext(filename)[1].lower()
        extracted_text = ""

        if ext == ".pdf":
            import io
            reader = PdfReader(io.BytesIO(file_bytes))
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    extracted_text += text + "\n"
        else:
            # TXT, MD, Code files
            extracted_text = file_bytes.decode("utf-8", errors="ignore")

        if not extracted_text.strip():
            return {"filename": filename, "chunks_indexed": 0, "status": "empty_text"}

        chunks = chunk_text(extracted_text)
        metadatas = [{"filename": filename, "chunk_index": i} for i in range(len(chunks))]

        ids = vector_store.add_documents(chunks=chunks, metadatas=metadatas)

        logger.info("document_ingested", filename=filename, chunks=len(chunks))
        return {
            "filename": filename,
            "chunks_indexed": len(chunks),
            "document_ids": ids,
            "status": "success"
        }

ingestion_service = DocumentIngestionService()
