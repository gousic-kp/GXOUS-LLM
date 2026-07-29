from fastapi import APIRouter, UploadFile, File, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.rag.ingestion import ingestion_service
from app.services.rag.vector_store import vector_store

router = APIRouter(prefix="/rag", tags=["RAG & Knowledge"])

class RAGQueryRequest(BaseModel):
    query: str
    top_k: int = 3

class RAGQueryResponse(BaseModel):
    query: str
    results: List[Dict[str, Any]]

@router.post("/upload")
async def upload_document_for_rag(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Invalid filename")

    content = await file.read()
    result = await ingestion_service.process_file(content, file.filename)
    return result

@router.post("/query", response_model=RAGQueryResponse)
async def query_rag_knowledge(request: RAGQueryRequest):
    results = vector_store.search_similar(query=request.query, top_k=request.top_k)
    return RAGQueryResponse(query=request.query, results=results)
