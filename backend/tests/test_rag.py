import pytest
from app.services.rag.ingestion import chunk_text

def test_text_chunking():
    sample_text = "word " * 1200 # 1200 words
    chunks = chunk_text(sample_text, chunk_size=500, overlap=50)
    assert len(chunks) >= 2
    assert "word" in chunks[0]
