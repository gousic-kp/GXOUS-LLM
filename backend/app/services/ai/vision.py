import base64
from typing import Dict, Any, List, Optional
from pydantic import BaseModel

class ImageAttachment(BaseModel):
    filename: str
    content_type: str # image/jpeg, image/png, image/webp
    data_base64: str

class MultimodalVisionHandler:
    @staticmethod
    def prepare_openai_vision_payload(prompt: str, image: ImageAttachment) -> List[Dict[str, Any]]:
        return [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{image.content_type};base64,{image.data_base64}"
                        }
                    }
                ]
            }
        ]

    @staticmethod
    def prepare_gemini_vision_payload(prompt: str, image_bytes: bytes, mime_type: str = "image/png") -> Dict[str, Any]:
        return {
            "prompt": prompt,
            "inline_data": {
                "mime_type": mime_type,
                "data": base64.b64encode(image_bytes).decode("utf-8")
            }
        }

vision_handler = MultimodalVisionHandler()
