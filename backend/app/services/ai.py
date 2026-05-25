from __future__ import annotations

import httpx

from app.settings import settings


async def generate_ai_summary(username: str, insight_seed: dict[str, object]) -> str | None:
    if not settings.openai_api_key:
        return None

    prompt = (
        "Write a concise developer progress report in 4 sentences. "
        "Be specific, encouraging, and practical. "
        f"Developer: {username}. Data: {insight_seed}"
    )

    async with httpx.AsyncClient(timeout=25) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.openai_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.openai_model,
                "messages": [
                    {"role": "system", "content": "You are CodePulse, a developer growth coach."},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
            },
        )

    if response.status_code >= 400:
        return None

    payload = response.json()
    return payload["choices"][0]["message"]["content"].strip()
