# GXOUS Real-Time Streaming & RAG Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Next.js Client (GXOUS UI)
    participant WS as WebSocket Manager
    participant RAG as ChromaDB Vector Store
    participant Factory as LLM Provider Factory
    participant LLM as Target Provider (OpenAI / Ollama / Gemini)

    User->>Frontend: Type prompt & click Send
    Frontend->>WS: Connect /ws/chat/{conversation_id}
    WS-->>Frontend: Connection Status = "connected"

    opt RAG Document Context Ingestion
        Frontend->>RAG: Search similar embeddings for query
        RAG-->>Frontend: Return top-3 relevant context chunks
    end

    Frontend->>WS: Send JSON payload {content, model, context}
    WS->>Factory: Get provider instance (model_id)
    Factory-->>WS: Return Provider (e.g. OpenAI / Ollama)

    WS->>LLM: Initiate async streaming (generate_stream)

    loop Token-by-Token Streaming
        LLM-->>WS: Yield chunk ("Hello")
        WS-->>Frontend: Send WebSocket message {type: "token", token: "Hello"}
        Frontend-->>User: Render live typewriter effect with blinking cursor
    end

    LLM-->>WS: Stream finish_reason="stop"
    WS-->>Frontend: Send WebSocket message {type: "done", total_tokens: 142}
    Frontend-->>User: Finalize message & update animated token counter
```
