import os
import json
import sys

# Ensure backend directory is in python path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
sys.path.insert(0, backend_dir)

from app.services.rag.vector_store import vector_store

def ingest_qa_dataset():
    dataset_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dataset_20_questions.jsonl"))
    if not os.path.exists(dataset_path):
        print(f"Error: Dataset file not found at {dataset_path}")
        return

    documents = []
    metadatas = []
    
    with open(dataset_path, "r", encoding="utf-8") as f:
        for index, line in enumerate(f, 1):
            if not line.strip():
                continue
            data = json.loads(line)
            messages = data.get("messages", [])
            user_question = ""
            assistant_answer = ""
            for msg in messages:
                if msg.get("role") == "user":
                    user_question = msg.get("content", "")
                elif msg.get("role") == "assistant":
                    assistant_answer = msg.get("content", "")

            if user_question and assistant_answer:
                doc_text = f"Question: {user_question}\nAnswer: {assistant_answer}"
                documents.append(doc_text)
                metadatas.append({
                    "source": "dataset_20_questions",
                    "question_id": index,
                    "question": user_question
                })

    ids = vector_store.add_documents(chunks=documents, metadatas=metadatas)
    print(f"Successfully ingested {len(ids)} QA pairs into ChromaDB vector store (Collection: {vector_store.collection_name}).")

if __name__ == "__main__":
    ingest_qa_dataset()
