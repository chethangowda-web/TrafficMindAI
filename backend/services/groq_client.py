import os
import json
import httpx
from typing import Optional

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_VISION_MODEL = os.environ.get("GROQ_VISION_MODEL", "llama-3.2-90b-vision-preview")


async def call_groq(
    system_prompt: str,
    user_prompt: str,
    json_mode: bool = True,
    model: Optional[str] = None,
    temperature: float = 0.1,
    max_tokens: int = 1024,
) -> dict:
    if not GROQ_API_KEY:
        return {"error": "GROQ_API_KEY not set", "fallback": True}

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": model or GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(GROQ_API_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]

            if json_mode:
                return json.loads(content)
            return {"text": content}
    except Exception as e:
        return {"error": str(e), "fallback": True}


async def call_groq_vision(
    system_prompt: str,
    base64_image: str,
    user_prompt: str = "Describe this traffic image in detail.",
    json_mode: bool = True,
    model: Optional[str] = None,
) -> dict:
    if not GROQ_API_KEY:
        return {"error": "GROQ_API_KEY not set", "fallback": True}

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": model or GROQ_VISION_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": user_prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_image}"
                        },
                    },
                ],
            },
        ],
        "temperature": 0.1,
        "max_tokens": 1024,
    }

    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(GROQ_API_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            if json_mode:
                return json.loads(content)
            return {"text": content}
    except Exception as e:
        return {"error": str(e), "fallback": True}
