import time
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.redis import get_redis
from app.core.logging import logger

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute: int = 120):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute

    async def dispatch(self, request: Request, call_next):
        # Exclude static files, docs, health check from rate limiting
        if request.url.path in ["/docs", "/openapi.json", "/health", "/redoc"] or request.url.path.startswith("/ws"):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        redis = await get_redis()

        if redis:
            key = f"rate_limit:{client_ip}:{int(time.time() // 60)}"
            try:
                current_requests = await redis.incr(key)
                if current_requests == 1:
                    await redis.expire(key, 60)
                if current_requests > self.requests_per_minute:
                    logger.warning("rate_limit_exceeded", ip=client_ip, count=current_requests)
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail="Rate limit exceeded. Please wait before making more requests."
                    )
            except Exception as e:
                # If Redis is unavailable or fails, log and bypass rate limit safely
                logger.error("rate_limit_redis_error", error=str(e))

        return await call_next(request)
