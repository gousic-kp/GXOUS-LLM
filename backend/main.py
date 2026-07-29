import asyncio
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import setup_logging, correlation_id_middleware, logger
from app.core.database import init_db, engine
from app.core.redis import init_redis, close_redis
from app.middleware.rate_limit import RateLimitMiddleware
from app.api.v1 import api_v1_router
from app.websockets.manager import ws_manager
from app.services.metrics import metrics_service
from app.services.ai.factory import LLMProviderFactory
from app.services.rag.vector_store import vector_store

# Initialize logger
setup_logging(settings.LOG_LEVEL)

telemetry_task = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global telemetry_task
    logger.info("app_startup_begin", env=settings.ENVIRONMENT)

    # Initialize Database Tables with fallback support
    await init_db()

    # Initialize Redis
    await init_redis()

    # Start Background Telemetry Push Loop
    telemetry_task = asyncio.create_task(metrics_service.start_telemetry_loop(interval_seconds=2.0))

    yield

    # Shutdown sequence
    if telemetry_task:
        metrics_service.stop_telemetry_loop()
        telemetry_task.cancel()
    await close_redis()
    await engine.dispose()
    logger.info("app_shutdown_complete")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Correlation ID Middleware
app.middleware("http")(correlation_id_middleware)

# Rate Limiting Middleware
app.add_middleware(RateLimitMiddleware, requests_per_minute=120)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_v1_router)

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
    }

# Dedicated WebSocket for Real-Time Chat Token Streaming
@app.websocket("/ws/chat/{conversation_id}")
async def websocket_chat_endpoint(websocket: WebSocket, conversation_id: str):
    await ws_manager.connect(websocket, channel_id=conversation_id)
    try:
        # Emit connection status indicator
        await websocket.send_text(json.dumps({
            "type": "connection_status",
            "status": "connected",
            "conversation_id": conversation_id
        }))

        while True:
            data_text = await websocket.receive_text()
            data = json.loads(data_text)
            msg_type = data.get("type", "chat_message")

            if msg_type == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
            elif msg_type == "typing":
                # Broadcast typing status indicator
                await ws_manager.broadcast_to_channel({
                    "type": "typing_status",
                    "user": data.get("user", "User"),
                    "is_typing": data.get("is_typing", True)
                }, channel_id=conversation_id)
            elif msg_type == "chat_message":
                user_prompt = data.get("content", "")
                model_name = data.get("model", "gpt-4o-mini")
                logger.info("websocket_chat_message_received", model=model_name, prompt=user_prompt[:50])

                # Query ChromaDB vector store for RAG context
                system_prompt = data.get("system_prompt")
                try:
                    similar_docs = vector_store.search_similar(user_prompt, top_k=3)
                    if similar_docs:
                        top_dist = similar_docs[0].get("distance", 1.0)
                        logger.info("rag_search_matched", top_distance=top_dist, top_content=similar_docs[0]["content"][:60])
                        if top_dist <= 0.85:
                            system_prompt = f"Knowledge Base Context:\n{similar_docs[0]['content']}"
                except Exception as rag_err:
                    logger.error("rag_search_warning", error=str(rag_err), exc_info=True)

                try:
                    provider = LLMProviderFactory.get_provider(model_name)
                    async for chunk in provider.generate_stream(prompt=user_prompt, system_prompt=system_prompt):
                        await websocket.send_text(json.dumps({
                            "type": "token",
                            "token": chunk.token,
                            "finish_reason": chunk.finish_reason,
                            "prompt_tokens": chunk.prompt_tokens,
                            "completion_tokens": chunk.completion_tokens,
                            "total_tokens": chunk.total_tokens
                        }))
                    await websocket.send_text(json.dumps({
                        "type": "done",
                        "finish_reason": "stop"
                    }))
                except WebSocketDisconnect:
                    logger.info("websocket_client_disconnected_during_stream")
                    break
                except Exception as stream_err:
                    logger.error("chat_stream_failed", error=str(stream_err))
                    try:
                        await websocket.send_text(json.dumps({
                            "type": "token",
                            "token": f"\n[AI Stream Error: {str(stream_err)}]"
                        }))
                        await websocket.send_text(json.dumps({
                            "type": "done",
                            "finish_reason": "error"
                        }))
                    except Exception:
                        pass

    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, channel_id=conversation_id)
    except Exception as e:
        logger.error("websocket_error", error=str(e))
        ws_manager.disconnect(websocket, channel_id=conversation_id)

# Dedicated WebSocket for Real-Time Admin Telemetry
@app.websocket("/ws/metrics")
async def websocket_metrics_endpoint(websocket: WebSocket):
    await ws_manager.connect_metrics(websocket)
    try:
        # Send immediate telemetry on connection
        initial_telemetry = metrics_service.get_system_telemetry()
        await websocket.send_text(json.dumps(initial_telemetry))
        while True:
            await websocket.receive_text() # keep alive
    except WebSocketDisconnect:
        ws_manager.disconnect_metrics(websocket)
    except Exception as e:
        logger.error("metrics_ws_error", error=str(e))
        ws_manager.disconnect_metrics(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
