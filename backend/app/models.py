from pydantic import BaseModel, Field


class LanguageStat(BaseModel):
    name: str
    repos: int
    bytes: int = 0


class RepoSummary(BaseModel):
    name: str
    description: str | None = None
    language: str | None = None
    stars: int
    forks: int
    open_issues: int
    pushed_at: str | None = None
    url: str


class ActivityPoint(BaseModel):
    label: str
    count: int


class ProgressReport(BaseModel):
    username: str
    display_name: str | None = None
    avatar_url: str
    profile_url: str
    public_repos: int
    followers: int
    following: int
    total_stars: int
    total_forks: int
    active_repos: int
    primary_languages: list[LanguageStat]
    recent_repos: list[RepoSummary]
    activity: list[ActivityPoint]
    built_this_week: list[str]
    practiced_technologies: list[str]
    improvement_signals: list[str]
    next_topics: list[str]
    ai_summary: str


class AnalyzeRequest(BaseModel):
    username: str = Field(min_length=1, max_length=39)
