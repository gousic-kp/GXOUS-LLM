import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, JSON, Float, Integer
from app.core.database import Base

class ModelConfig(Base):
    __tablename__ = "model_configs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, unique=True, nullable=False) # e.g. "gxous-ollama-llama3", "gpt-4o", "gemini-1.5-pro"
    provider = Column(String, nullable=False) # "ollama", "openai", "gemini", "huggingface", "gguf"
    display_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_enabled = Column(Boolean, default=True)
    context_window = Column(Integer, default=8192)
    max_tokens = Column(Integer, default=4096)
    temperature = Column(Float, default=0.7)
    parameters = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class SystemMetric(Base):
    __tablename__ = "system_metrics"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    cpu_percent = Column(Float, nullable=False)
    memory_percent = Column(Float, nullable=False)
    active_connections = Column(Integer, default=0)
    requests_per_second = Column(Float, default=0.0)
    avg_latency_ms = Column(Float, default=0.0)
    timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
