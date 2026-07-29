# GXOUS System Architecture

GXOUS (OpenLLM Studio) is designed around a modern, event-driven, microservices-ready architecture supporting real-time bi-directional streaming, multi-provider LLM dynamic switching, and vector-backed RAG knowledge augmentation.

```mermaid
graph TD
    Client[Next.js 14 Frontend Client<br/>React + Tailwind + Framer Motion + GSAP]
    Nginx[Nginx Reverse Proxy & Load Balancer]
    FastAPI[FastAPI Backend Engine<br/>Uvicorn Async Worker]
    Redis[(Redis 7 Pub/Sub & Session Store)]
    Postgres[(PostgreSQL 16 Relational DB)]
    Chroma[(ChromaDB Vector Store)]

    LLM_Ollama[Ollama Local Engine]
    LLM_OpenAI[OpenAI GPT-4o API]
    LLM_Gemini[Google Gemini 1.5 API]
    LLM_HF[HuggingFace Inference API]

    Client -->|HTTP REST / WebSocket / SSE| Nginx
    Nginx -->|Proxy HTTP / WSS| FastAPI

    FastAPI -->|Async ORM| Postgres
    FastAPI -->|Rate Limit / Live Telemetry| Redis
    FastAPI -->|Vector Embeddings & Semantic Search| Chroma

    FastAPI -->|Stream Tokens| LLM_Ollama
    FastAPI -->|Stream Tokens| LLM_OpenAI
    FastAPI -->|Stream Tokens| LLM_Gemini
    FastAPI -->|Stream Tokens| LLM_HF
```

## Core Architectural Layers

1. **Frontend Motion & UI Layer**:
   - Built on Next.js 14 App Router, TypeScript, Framer Motion, and GSAP.
   - Shared motion component library (`StreamText`, `FadeIn`, `ScaleSpring`, `PulseDot`, `AnimatedCounter`, `AmbientBackground`).
   - Token-by-token typewriter rendering with blinking cursor cursor synced to WebSocket chunks.

2. **Real-Time WebSocket & Telemetry Bus**:
   - Bi-directional token streaming channel (`/ws/chat/{conversation_id}`).
   - Dedicated admin telemetry push channel (`/ws/metrics`) broadcasting CPU, RAM, active sockets, and RPS every 2.0s.

3. **Multi-Provider AI Factory**:
   - Provider Strategy pattern (`BaseLLMProvider`) supporting Ollama, OpenAI, Gemini, HuggingFace, and GGUF.
   - Dynamic hot-swappable model switcher allowing users to switch models mid-conversation.
   - Tiktoken token counting and prompt context window truncation.

4. **Vector Search & RAG Pipeline**:
   - Automatic PDF, TXT, MD, and Code chunking via `DocumentIngestionService`.
   - ChromaDB persistent vector index for similarity search.
