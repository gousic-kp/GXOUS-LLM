import redis.asyncio as redis
from typing import Optional
from app.core.config import settings
from app.core.logging import logger

redis_client: Optional[redis.Redis] = None

async def init_redis():
    global redis_client
    try:
        redis_client = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)
        await redis_client.ping()
        logger.info("redis_connected", url=settings.REDIS_URL)
    except Exception as e:
        logger.warning("redis_connection_fallback", error=str(e), msg="Redis unavailable, falling back to in-memory mode if needed")
        redis_client = None

async def get_redis() -> Optional[redis.Redis]:
    return redis_client

async def close_redis():
    global redis_client
    if redis_client:
        await redis_client.close()
        logger.info("redis_closed")
