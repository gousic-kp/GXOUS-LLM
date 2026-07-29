# GXOUS — OpenLLM Studio AI Platform (v2)

**GXOUS** (OpenLLM Studio) is a production-ready, ChatGPT-quality Large Language Model platform supporting local open-source LLMs (Ollama, HuggingFace, GGUF) and cloud provider APIs (OpenAI, Google Gemini) with real-time WebSocket token streaming, vector search (ChromaDB), fluid motion UI (Framer Motion & GSAP), and live telemetry monitoring.

---

## Key Features

- **Fluid Motion & Real-Time UX**:
  - Token-by-token live typewriter streaming with blinking cursor (`StreamText`).
  - Spring-animated collapsible sidebar, smooth route transitions, micro-scale button feedback.
  - Ambient particle canvas background layer (`AmbientBackground`).
  - Live WebSocket connection status indicator (`PulseDot`).
  - Real-time animated token counter (`AnimatedCounter`).

- **Multi-Provider AI Core**:
  - Local LLM support via **Ollama** (`http://localhost:11434`).
  - **OpenAI** GPT-4o / GPT-4o-mini streaming.
  - **Google Gemini** 1.5 Pro / Flash streaming.
  - **Hugging Face** Inference API support.
  - Hot-swappable model switching per conversation.

- **RAG Knowledge Pipeline**:
  - PDF, TXT, Markdown, and Code file ingestion.
  - Automatic document chunking and vector indexing via **ChromaDB**.
  - Drag-and-drop file upload zone with animated dashed overlay.

- **Admin Telemetry & Analytics**:
  - Live system health dashboard (CPU %, RAM %, Active Sockets, Token Volume).
  - WebSocket push metrics stream updated every 2.0 seconds.

- **Authentication & Security**:
  - Async JWT access & refresh tokens.
  - Redis session revocation store.
  - Sliding-window rate limiting per IP.
  - Security headers & CORS allowlist.

---

## Project Structure

```
GXOUS LLM/
├── frontend/                     # Next.js 14 (App Router), Tailwind CSS, Framer Motion, GSAP
│   ├── src/
│   │   ├── app/                  # Chat, Admin, Settings, Auth routes
│   │   ├── components/
│   │   │   ├── motion/           # Motion primitive library (<StreamText>, <PulseDot>, etc.)
│   │   │   ├── chat/             # Chat UI, Composer, Sidebar, TopHeader
│   │   │   └── admin/            # Admin Telemetry & System Cards
│   │   ├── store/                # Zustand client state
│   │   └── hooks/                # WebSocket hooks
│   └── package.json
│
├── backend/                      # Python FastAPI backend engine
│   ├── app/
│   │   ├── api/v1/               # Auth, Chat, Models, Admin, RAG routes
│   │   ├── core/                 # Config, Database, Redis, Security, Logging
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── schemas/              # Pydantic v2 schemas
│   │   ├── services/
│   │   │   ├── ai/               # Unified Provider Factory (Ollama, OpenAI, Gemini, HF)
│   │   │   ├── rag/              # Ingestion & ChromaDB vector store
│   │   │   └── metrics/          # Live system telemetry collector
│   │   └── websockets/           # WebSocket connection manager
│   ├── tests/                    # Pytest test suite
│   ├── main.py                   # FastAPI entrypoint
│   └── requirements.txt
│
├── docker/                       # Multi-stage Dockerfiles & Nginx proxy config
├── docs/                         # Architecture, ER, and Sequence diagrams
└── docker-compose.yml            # Local full-stack orchestration
```

---

## Quickstart Guide

### Option 1: Running with Docker Compose (Recommended)

To launch the complete stack (Frontend, Backend, Postgres, Redis, ChromaDB, Nginx):

```bash
docker-compose up --build
```

Access the app at:
- **Frontend App**: `http://localhost` (or `http://localhost:3000`)
- **Backend Swagger API Docs**: `http://localhost:8000/docs`

### Option 2: Local Development Setup

#### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env

# Run FastAPI server
uvicorn main:app --reload --port 8000
```

#### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local

# Run Next.js dev server
npm run dev
```

---

## Running Tests

To run the backend test suite:

```bash
cd backend
pytest
```

---

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [ER Diagram](docs/ER_DIAGRAM.md)
- [Sequence Diagram](docs/SEQUENCE_DIAGRAM.md)
