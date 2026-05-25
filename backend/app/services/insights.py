from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from typing import Any

from app.models import ActivityPoint, LanguageStat, ProgressReport, RepoSummary
from app.services.github import is_recent, parse_github_datetime


def build_progress_report(raw: dict[str, Any], ai_summary: str | None = None) -> ProgressReport:
    user = raw["user"]
    repos = [repo for repo in raw["repos"] if not repo.get("fork")]
    language_maps = raw["language_maps"]

    language_counts = Counter(repo.get("language") for repo in repos if repo.get("language"))
    language_bytes: defaultdict[str, int] = defaultdict(int)
    for language_map in language_maps.values():
        for language, size in language_map.items():
            language_bytes[language] += size

    languages = [
        LanguageStat(name=name, repos=count, bytes=language_bytes[name])
        for name, count in language_counts.most_common(8)
    ]

    recent_repos = [
        RepoSummary(
            name=repo["name"],
            description=repo.get("description"),
            language=repo.get("language"),
            stars=repo.get("stargazers_count", 0),
            forks=repo.get("forks_count", 0),
            open_issues=repo.get("open_issues_count", 0),
            pushed_at=repo.get("pushed_at"),
            url=repo.get("html_url", ""),
        )
        for repo in repos[:8]
    ]

    activity = build_activity_points(repos)
    recent_names = [repo["name"] for repo in repos if is_recent(repo.get("pushed_at"))]
    practiced = [language.name for language in languages[:5]]

    improvement_signals = build_improvement_signals(repos, languages)
    next_topics = build_next_topics(languages, repos)

    fallback_summary = build_fallback_summary(user["login"], recent_names, practiced, next_topics)

    return ProgressReport(
        generated_at=datetime.now(timezone.utc).isoformat(),
        username=user["login"],
        display_name=user.get("name"),
        avatar_url=user.get("avatar_url", ""),
        profile_url=user.get("html_url", ""),
        public_repos=user.get("public_repos", 0),
        followers=user.get("followers", 0),
        following=user.get("following", 0),
        total_stars=sum(repo.get("stargazers_count", 0) for repo in repos),
        total_forks=sum(repo.get("forks_count", 0) for repo in repos),
        active_repos=sum(1 for repo in repos if is_recent(repo.get("pushed_at"), days=30)),
        primary_languages=languages,
        recent_repos=recent_repos,
        activity=activity,
        built_this_week=recent_names[:5] or ["No public repositories were updated in the last 7 days."],
        practiced_technologies=practiced or ["No dominant language detected yet."],
        improvement_signals=improvement_signals,
        next_topics=next_topics,
        ai_summary=ai_summary or fallback_summary,
    )


def build_activity_points(repos: list[dict[str, Any]]) -> list[ActivityPoint]:
    now = datetime.now(timezone.utc)
    points: list[ActivityPoint] = []

    for offset in range(6, -1, -1):
        day = now - timedelta(days=offset)
        count = 0
        for repo in repos:
            pushed_at = parse_github_datetime(repo.get("pushed_at"))
            if pushed_at and pushed_at.date() == day.date():
                count += 1
        points.append(ActivityPoint(label=day.strftime("%a"), count=count))

    return points


def build_improvement_signals(repos: list[dict[str, Any]], languages: list[LanguageStat]) -> list[str]:
    signals: list[str] = []
    active_count = sum(1 for repo in repos if is_recent(repo.get("pushed_at"), days=30))

    if active_count:
        signals.append(f"{active_count} repositories have activity in the last 30 days.")
    if len(languages) >= 3:
        signals.append("Your recent work spans multiple languages, which shows breadth.")
    if any(repo.get("stargazers_count", 0) > 0 for repo in repos):
        signals.append("Some projects are receiving external attention through stars.")
    if not signals:
        signals.append("Start pushing small weekly changes so CodePulse can detect progress trends.")

    return signals


def build_next_topics(languages: list[LanguageStat], repos: list[dict[str, Any]]) -> list[str]:
    topics = ["Write README updates for your most active repositories"]
    names = {language.name.lower() for language in languages}

    if "python" in names:
        topics.append("Add tests and type hints to Python projects")
    if "typescript" in names or "javascript" in names:
        topics.append("Practice component structure, state management, and frontend testing")
    if not any(repo.get("has_issues") for repo in repos):
        topics.append("Enable issues and track small tasks publicly")
    topics.append("Create one small weekly feature branch and merge it with a clear PR description")

    return topics[:4]


def build_fallback_summary(
    username: str, recent_names: list[str], practiced: list[str], next_topics: list[str]
) -> str:
    built = ", ".join(recent_names[:3]) if recent_names else "no public repos updated this week"
    tech = ", ".join(practiced[:3]) if practiced else "your next chosen stack"
    focus = next_topics[0] if next_topics else "keep a steady weekly coding rhythm"
    return f"{username} worked on {built}. The strongest practice signals are {tech}. Next focus: {focus}."
