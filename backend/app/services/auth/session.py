from typing import Optional
from app.core.redis import get_redis
from app.core.logging import logger

class SessionManager:
    @staticmethod
    async def revoke_token(jti_or_token: str, expire_seconds: int = 86400):
        redis = await get_redis()
        if redis:
            await redis.setex(f"token_blacklist:{jti_or_token}", expire_seconds, "revoked")
            logger.info("token_revoked", token_id=jti_or_token)

    @staticmethod
    async def is_token_revoked(jti_or_token: str) -> bool:
        redis = await get_redis()
        if redis:
            val = await redis.get(f"token_blacklist:{jti_or_token}")
            return val is not None
        return False
