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

export type ProgressReport = {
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
  primary_languages: LanguageStat[];
  recent_repos: RepoSummary[];
  activity: ActivityPoint[];
  built_this_week: string[];
  practiced_technologies: string[];
  improvement_signals: string[];
  next_topics: string[];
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
