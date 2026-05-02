from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import AnalyzeRequest, ProgressReport
from app.services.ai import generate_ai_summary
from app.services.github import GitHubClient
from app.services.insights import build_progress_report


app = FastAPI(title="CodePulse API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/analyze", response_model=ProgressReport)
async def analyze(request: AnalyzeRequest) -> ProgressReport:
    github = GitHubClient()
    raw = await github.fetch_user_report_data(request.username)
    draft = build_progress_report(raw)
    ai_summary = await generate_ai_summary(
        draft.username,
        {
            "built_this_week": draft.built_this_week,
            "practiced_technologies": draft.practiced_technologies,
            "improvement_signals": draft.improvement_signals,
            "next_topics": draft.next_topics,
        },
    )
    return build_progress_report(raw, ai_summary=ai_summary)
