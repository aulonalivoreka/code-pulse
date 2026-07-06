from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class LanguageStat(BaseModel):
    name: str
    repos: int
    bytes: int = 0


class RepoSummary(BaseModel):
    name: str
    description: Optional[str] = None
    language: Optional[str] = None
    stars: int
    forks: int
    open_issues: int
    pushed_at: Optional[str] = None
    url: str


class ActivityPoint(BaseModel):
    label: str
    count: int


class CommitSummary(BaseModel):
    repo: str
    sha: str
    message: str
    author: Optional[str] = None
    date: Optional[str] = None
    additions: int = 0
    deletions: int = 0
    files_changed: int = 0
    url: str


class PulseBreakdownItem(BaseModel):
    label: str
    score: int
    detail: str


class ComparisonMetric(BaseModel):
    label: str
    current: int
    previous: int
    delta: int


class WeeklyComparison(BaseModel):
    previous_report_id: int
    previous_generated_at: str
    pulse_delta: int
    metrics: list[ComparisonMetric]
    summary: str


class ProgressReport(BaseModel):
    report_id: Optional[int] = None
    generated_at: str
    username: str
    display_name: Optional[str] = None
    avatar_url: str
    profile_url: str
    public_repos: int
    followers: int
    following: int
    total_stars: int
    total_forks: int
    active_repos: int
    total_commits: int = 0
    total_additions: int = 0
    total_deletions: int = 0
    total_files_changed: int = 0
    pulse_score: int = 0
    pulse_level: str = "Warming up"
    pulse_breakdown: list[PulseBreakdownItem] = Field(default_factory=list)
    weekly_comparison: Optional[WeeklyComparison] = None
    primary_languages: list[LanguageStat]
    recent_repos: list[RepoSummary]
    recent_commits: list[CommitSummary] = Field(default_factory=list)
    activity: list[ActivityPoint]
    built_this_week: list[str]
    practiced_technologies: list[str]
    improvement_signals: list[str]
    next_topics: list[str]
    ai_summary: str


class AnalyzeRequest(BaseModel):
    username: str = Field(min_length=1, max_length=39)


class SavedReportSummary(BaseModel):
    id: int
    username: str
    display_name: Optional[str] = None
    avatar_url: str
    generated_at: str
    total_stars: int
    active_repos: int
    total_commits: int = 0
    pulse_score: int = 0
    top_language: Optional[str] = None
    ai_summary: str
