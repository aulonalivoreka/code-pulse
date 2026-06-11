export type LanguageStat = {
  name: string;
  repos: number;
  bytes: number;
};

export type RepoSummary = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  open_issues: number;
  pushed_at: string | null;
  url: string;
};

export type ActivityPoint = {
  label: string;
  count: number;
};

export type CommitSummary = {
  repo: string;
  sha: string;
  message: string;
  author: string | null;
  date: string | null;
  additions: number;
  deletions: number;
  files_changed: number;
  url: string;
};

export type ProgressReport = {
  report_id: number | null;
  generated_at: string;
  username: string;
  display_name: string | null;
  avatar_url: string;
  profile_url: string;
  public_repos: number;
  followers: number;
  following: number;
  total_stars: number;
  total_forks: number;
  active_repos: number;
  total_commits: number;
  total_additions: number;
  total_deletions: number;
  total_files_changed: number;
  primary_languages: LanguageStat[];
  recent_repos: RepoSummary[];
  recent_commits: CommitSummary[];
  activity: ActivityPoint[];
  built_this_week: string[];
  practiced_technologies: string[];
  improvement_signals: string[];
  next_topics: string[];
  ai_summary: string;
};

export type SavedReportSummary = {
  id: number;
  username: string;
  display_name: string | null;
  avatar_url: string;
  generated_at: string;
  total_stars: number;
  active_repos: number;
  total_commits: number;
  top_language: string | null;
  ai_summary: string;
};

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function analyzeGitHubUser(username: string): Promise<ProgressReport> {
  const response = await fetch(`${API_URL}/api/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.detail ?? "Could not analyze this GitHub profile.");
  }

  return response.json();
}

export async function getSavedReports(): Promise<SavedReportSummary[]> {
  const response = await fetch(`${API_URL}/api/reports`);

  if (!response.ok) {
    throw new Error("Could not load saved reports.");
  }

  return response.json();
}

export async function getSavedReport(reportId: number): Promise<ProgressReport> {
  const response = await fetch(`${API_URL}/api/reports/${reportId}`);

  if (!response.ok) {
    throw new Error("Could not load this report.");
  }

  return response.json();
}
