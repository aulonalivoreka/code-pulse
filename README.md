# CodePulse

CodePulse is a developer progress dashboard that turns GitHub activity into weekly insights: what you built, which technologies you practiced, how your work changed over time, and what to focus on next.

This first MVP imports public GitHub activity by username and renders a progress report dashboard. It is designed to grow into a full third-year CSE project with authentication, background jobs, AI summaries, and shareable profiles.

## MVP Features

- Import public GitHub profile and repositories by username
- Analyze languages, stars, forks, recent repository activity, and project streaks
- Generate a weekly developer progress report
- Optional AI-powered recommendations when `OPENAI_API_KEY` is configured
- React dashboard with GitHub-style analytics cards and charts
- FastAPI backend with clean service boundaries

## Tech Stack

- Backend: FastAPI, httpx, Pydantic
- Frontend: React, TypeScript, Vite, Recharts
- Data source: GitHub REST API
- AI: OpenAI API compatible chat endpoint, optional

## Project Structure

```text
backend/
  app/
    main.py
    models.py
    services/
frontend/
  src/
    App.tsx
    api.ts
    main.tsx
    styles.css
```

## Run Locally

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Environment

Backend environment variables live in `backend/.env`.

```bash
GITHUB_TOKEN=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

`GITHUB_TOKEN` is optional for public data, but recommended because unauthenticated GitHub requests have low rate limits.

## Next Milestones

1. Add GitHub OAuth login and user sessions.
2. Store imported snapshots in PostgreSQL.
3. Add scheduled weekly imports with APScheduler or Celery.
4. Analyze commits and pull requests in more detail.
5. Add code-quality signals from lint and test results.
6. Generate shareable public developer profile pages.
7. Export resume/project reports from GitHub history.
