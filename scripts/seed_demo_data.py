import asyncio
import os
import sys

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend")))

from sqlalchemy.future import select
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.chat import Conversation, Message
from app.models.model_config import ModelConfig

async def seed_data():
    print("Initializing Database Seed for GXOUS...")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # Check if Admin User exists
        result = await db.execute(select(User).where(User.email == "admin@gxous.ai"))
        admin_user = result.scalars().first()

        if not admin_user:
            admin_user = User(
                email="admin@gxous.ai",
                username="admin",
                full_name="GXOUS Administrator",
                hashed_password=get_password_hash("admin123456"),
                role=UserRole.ADMIN,
            )
            db.add(admin_user)
            await db.commit()
            await db.refresh(admin_user)
            print(f"Created Admin User: admin@gxous.ai (password: admin123456)")

        # Create Demo Conversation
        result = await db.execute(select(Conversation).where(Conversation.user_id == admin_user.id))
        existing_conv = result.scalars().first()

        if not existing_conv:
            demo_conv = Conversation(
                user_id=admin_user.id,
                title="Welcome to GXOUS v2",
                model_name="gpt-4o-mini",
                system_prompt="You are GXOUS, a helpful AI coding assistant.",
            )
            db.add(demo_conv)
            await db.commit()
            await db.refresh(demo_conv)

            m1 = Message(
                conversation_id=demo_conv.id,
                role="user",
                content="What makes GXOUS unique?",
            )
            m2 = Message(
                conversation_id=demo_conv.id,
                role="assistant",
                content="**GXOUS** is a high-performance open-source LLM platform featuring:\n- **Fluid motion UI** powered by Framer Motion and GSAP.\n- **Multi-provider streaming** across Ollama, OpenAI, Gemini, and HuggingFace.\n- **Built-in RAG & ChromaDB vector search** for document intelligence.\n- **Real-time WebSocket telemetry** monitoring system health.",
                prompt_tokens=15,
                completion_tokens=65,
                total_tokens=80,
            )
            db.add_all([m1, m2])
            await db.commit()
            print("Created sample conversation and messages.")

        print("Database Seed Completed Successfully!")

if __name__ == "__main__":
    asyncio.run(seed_data())
