import asyncio
import psutil
import time
from typing import Dict, Any
from app.websockets.manager import ws_manager
from app.core.logging import logger

class MetricsService:
    def __init__(self):
        self._running = False
        self._total_requests = 0
        self._total_tokens_served = 0
        self._start_time = time.time()

    def increment_request(self):
        self._total_requests += 1

    def add_tokens(self, count: int):
        self._total_tokens_served += count

    def get_system_telemetry(self) -> Dict[str, Any]:
        cpu = psutil.cpu_percent(interval=None)
        memory = psutil.virtual_memory()
        uptime = time.time() - self._start_time
        rps = round(self._total_requests / max(uptime, 1), 2)

        return {
            "type": "metrics_update",
            "timestamp": time.time(),
            "cpu_percent": cpu,
            "memory_percent": memory.percent,
            "memory_used_mb": round(memory.used / (1024 * 1024), 2),
            "memory_total_mb": round(memory.total / (1024 * 1024), 2),
            "active_connections": len(ws_manager.active_connections),
            "total_requests": self._total_requests,
            "total_tokens_served": self._total_tokens_served,
            "requests_per_second": rps,
            "system_status": "healthy" if cpu < 90 and memory.percent < 90 else "degraded"
        }

    async def start_telemetry_loop(self, interval_seconds: float = 2.0):
        self._running = True
        logger.info("telemetry_loop_started")
        while self._running:
            try:
                telemetry = self.get_system_telemetry()
                await ws_manager.broadcast_metrics(telemetry)
            except Exception as e:
                logger.error("telemetry_broadcast_error", error=str(e))
            await asyncio.sleep(interval_seconds)

    def stop_telemetry_loop(self):
        self._running = False

metrics_service = MetricsService()
