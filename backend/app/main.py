from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database import get_report, init_db, list_reports, save_report
from app.models import AnalyzeRequest, ProgressReport, SavedReportSummary
from app.services.ai import generate_ai_summary
from app.services.github import GitHubClient
from app.services.insights import build_progress_report


app = FastAPI(title="CodePulse API", version="0.1.0")
init_db()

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
            "commits": draft.total_commits,
            "additions": draft.total_additions,
            "deletions": draft.total_deletions,
            "files_changed": draft.total_files_changed,
        },
    )
    report = build_progress_report(raw, ai_summary=ai_summary)
    return save_report(report)


@app.get("/api/reports", response_model=list[SavedReportSummary])
def saved_reports() -> list[SavedReportSummary]:
    return list_reports()


@app.get("/api/reports/{report_id}", response_model=ProgressReport)
def saved_report(report_id: int) -> ProgressReport:
    report = get_report(report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Saved report not found")
    return report
