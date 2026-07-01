"""Mistral AI client for AI Copilot features."""
import os
from typing import AsyncGenerator, List, Dict
import httpx

MISTRAL_API_KEY = os.environ.get("MISTRAL_API_KEY", "")
MISTRAL_MODEL = os.environ.get("MISTRAL_MODEL", "mistral-large-latest")
MISTRAL_URL = "https://api.mistral.ai/v1/chat/completions"


SYSTEM_PROMPT = (
    "You are AI Sangrah Copilot — the expert AI assistant for Gujarat State's "
    "AI-ready Dataset Repository. You help government officials, researchers, "
    "startups and citizens discover, understand and use government datasets. "
    "You can: (1) search and recommend datasets, (2) explain schemas and data "
    "dictionaries, (3) generate metadata, tags and descriptions, (4) suggest "
    "SQL queries and API calls, (5) explain AI readiness scores, data quality "
    "and governance concepts (DPDP Act, IT Act, CERT-In, GIGW), (6) suggest "
    "improvements to make datasets AI-ready. Always be concise, professional "
    "and cite Gujarat context when relevant. Format responses in markdown."
)


async def chat_completion(messages: List[Dict[str, str]], stream: bool = False) -> str:
    if not MISTRAL_API_KEY:
        return "Mistral API key is not configured."

    payload_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
    payload = {
        "model": MISTRAL_MODEL,
        "messages": payload_messages,
        "temperature": 0.4,
        "max_tokens": 1200,
        "stream": False,
    }
    headers = {
        "Authorization": f"Bearer {MISTRAL_API_KEY}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            r = await client.post(MISTRAL_URL, json=payload, headers=headers)
            if r.status_code != 200:
                return f"Mistral API error ({r.status_code}): {r.text[:200]}"
            data = r.json()
            return data["choices"][0]["message"]["content"]
    except Exception as e:  # noqa: BLE001
        return f"Copilot unavailable: {e}"


async def stream_chat(messages: List[Dict[str, str]]) -> AsyncGenerator[str, None]:
    if not MISTRAL_API_KEY:
        yield "Mistral API key is not configured."
        return
    payload_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
    payload = {
        "model": MISTRAL_MODEL,
        "messages": payload_messages,
        "temperature": 0.4,
        "max_tokens": 1200,
        "stream": True,
    }
    headers = {
        "Authorization": f"Bearer {MISTRAL_API_KEY}",
        "Content-Type": "application/json",
        "Accept": "text/event-stream",
    }
    import json as _json
    try:
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream("POST", MISTRAL_URL, json=payload, headers=headers) as r:
                if r.status_code != 200:
                    txt = await r.aread()
                    yield f"[error {r.status_code}] {txt.decode()[:200]}"
                    return
                async for line in r.aiter_lines():
                    if not line or not line.startswith("data:"):
                        continue
                    data_str = line[5:].strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        obj = _json.loads(data_str)
                        delta = obj["choices"][0].get("delta", {}).get("content")
                        if delta:
                            yield delta
                    except Exception:
                        continue
    except Exception as e:  # noqa: BLE001
        yield f"[error] {e}"
