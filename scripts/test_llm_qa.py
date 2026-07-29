import asyncio
import json
import websockets

async def ask_question(question: str, model: str = "gpt-4o-mini"):
    uri = "ws://localhost:8000/ws/chat/test-session"
    async with websockets.connect(uri) as ws:
        # Read initial status message
        await ws.recv()

        payload = {
            "type": "chat_message",
            "content": question,
            "model": model,
            "conversation_id": "test-session"
        }
        await ws.send(json.dumps(payload))

        full_response = []
        while True:
            msg_text = await ws.recv()
            data = json.loads(msg_text)
            if data.get("type") == "token":
                token = data.get("token", "")
                full_response.append(token)
            if data.get("type") == "done" or data.get("finish_reason") == "stop":
                break

        return "".join(full_response)

async def main():
    test_questions = [
        "What is GXOUS AI Studio?",
        "Which AI models are supported in GXOUS?",
        "How does real-time streaming work?",
        "How do I set up my API keys for OpenAI and Gemini?",
        "Can I run GXOUS completely offline?"
    ]

    print("==================================================")
    print("   GXOUS LLM PLATFORM - LIVE QUESTION & ANSWER   ")
    print("==================================================\n")

    for i, q in enumerate(test_questions, 1):
        print(f"[Question {i}]: {q}")
        response = await ask_question(q)
        print(f"[LLM Answer]:\n{response}")
        print("\n--------------------------------------------------\n")

if __name__ == "__main__":
    asyncio.run(main())
