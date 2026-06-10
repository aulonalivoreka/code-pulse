from __future__ import annotations

import sqlite3
from pathlib import Path

from app.models import ProgressReport, SavedReportSummary


BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "codepulse.sqlite"


def get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db() -> None:
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                display_name TEXT,
                avatar_url TEXT NOT NULL,
                generated_at TEXT NOT NULL,
                report_json TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_reports_username_generated
            ON reports (username, generated_at DESC)
            """
        )


def save_report(report: ProgressReport) -> ProgressReport:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO reports (
                username, display_name, avatar_url, generated_at, report_json
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                report.username,
                report.display_name,
                report.avatar_url,
                report.generated_at,
                report.model_dump_json(),
            ),
        )
        report.report_id = int(cursor.lastrowid)
        return report


def list_reports(limit: int = 12) -> list[SavedReportSummary]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, report_json
            FROM reports
            ORDER BY generated_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    summaries: list[SavedReportSummary] = []
    for row in rows:
        report = ProgressReport.model_validate_json(row["report_json"])
        top_language = report.primary_languages[0].name if report.primary_languages else None
        summaries.append(
            SavedReportSummary(
                id=row["id"],
                username=report.username,
                display_name=report.display_name,
                avatar_url=report.avatar_url,
                generated_at=report.generated_at,
                total_stars=report.total_stars,
                active_repos=report.active_repos,
                total_commits=report.total_commits,
                top_language=top_language,
                ai_summary=report.ai_summary,
            )
        )

    return summaries


def get_report(report_id: int) -> ProgressReport | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, report_json FROM reports WHERE id = ?",
            (report_id,),
        ).fetchone()

    if row is None:
        return None

    report = ProgressReport.model_validate_json(row["report_json"])
    report.report_id = row["id"]
    return report
