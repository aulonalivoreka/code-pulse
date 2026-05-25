from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

import httpx
from fastapi import HTTPException

from app.settings import settings


GITHUB_API = "https://api.github.com"


class GitHubClient:
    def __init__(self) -> None:
        self.headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if settings.github_token:
            self.headers["Authorization"] = f"Bearer {settings.github_token}"

    async def fetch_user_report_data(self, username: str) -> dict[str, Any]:
        async with httpx.AsyncClient(base_url=GITHUB_API, headers=self.headers, timeout=20) as client:
            user = await self._get(client, f"/users/{username}")
            repos = await self._get(
                client,
                f"/users/{username}/repos",
                params={"sort": "pushed", "direction": "desc", "per_page": 100},
            )

            language_maps = await self._fetch_language_maps(client, repos[:12])

        return {"user": user, "repos": repos, "language_maps": language_maps}

    async def _fetch_language_maps(
        self, client: httpx.AsyncClient, repos: list[dict[str, Any]]
    ) -> dict[str, dict[str, int]]:
        language_maps: dict[str, dict[str, int]] = {}
        for repo in repos:
            if repo.get("fork"):
                continue
            language_maps[repo["name"]] = await self._get(client, repo["languages_url"].replace(GITHUB_API, ""))
        return language_maps

    async def _get(
        self, client: httpx.AsyncClient, path: str, params: dict[str, Any] | None = None
    ) -> Any:
        response = await client.get(path, params=params)
        if response.status_code == 404:
            raise HTTPException(status_code=404, detail="GitHub user not found")
        if response.status_code == 403:
            raise HTTPException(status_code=429, detail="GitHub API rate limit reached")
        response.raise_for_status()
        return response.json()


def parse_github_datetime(value: str | None) -> datetime | None:
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def is_recent(value: str | None, days: int = 7) -> bool:
    parsed = parse_github_datetime(value)
    if not parsed:
        return False
    return parsed >= datetime.now(timezone.utc) - timedelta(days=days)
