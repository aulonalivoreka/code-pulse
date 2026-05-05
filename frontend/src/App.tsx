import { FormEvent, useState } from "react";
import type { ReactNode } from "react";
import { Activity, Brain, GitFork, GitGraph, Loader2, Star, Target, Zap } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyzeGitHubUser, ProgressReport } from "./api";

const sampleCards = [
  "What you built this week",
  "Technologies practiced",
  "Improvement signals",
  "Next focus topics",
];

export function App() {
  const [username, setUsername] = useState("torvalds");
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await analyzeGitHubUser(username.trim());
      setReport(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="intro">
        <div>
          <div className="brand-row">
            <span className="brand-mark"><Activity size={20} /></span>
            <span>CodePulse</span>
          </div>
          <h1>Developer progress reports from GitHub activity.</h1>
          <p>
            Analyze repositories, languages, recent work, and growth signals, then turn them into a
            weekly developer report you can keep improving.
          </p>
        </div>

        <form className="search-panel" onSubmit={handleSubmit}>
          <label htmlFor="username">GitHub username</label>
          <div className="search-row">
            <GitGraph size={20} />
            <input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="octocat"
            />
            <button disabled={loading || !username.trim()}>
              {loading ? <Loader2 className="spin" size={18} /> : <Zap size={18} />}
              Analyze
            </button>
          </div>
          {error ? <p className="error">{error}</p> : null}
        </form>
      </section>

      {report ? <Dashboard report={report} /> : <EmptyState />}
    </main>
  );
}

function EmptyState() {
  return (
    <section className="empty-grid">
      {sampleCards.map((title) => (
        <article className="placeholder-card" key={title}>
          <span />
          <h2>{title}</h2>
          <p>Run an analysis to fill this panel with live GitHub insights.</p>
        </article>
      ))}
    </section>
  );
}

function Dashboard({ report }: { report: ProgressReport }) {
  const languageData = report.primary_languages.map((language) => ({
    name: language.name,
    repos: language.repos,
    kb: Math.round(language.bytes / 1024),
  }));

  return (
    <section className="dashboard">
      <header className="profile-band">
        <img src={report.avatar_url} alt="" />
        <div>
          <p className="eyebrow">Weekly progress report</p>
          <h2>{report.display_name ?? report.username}</h2>
          <a href={report.profile_url} target="_blank" rel="noreferrer">
            @{report.username}
          </a>
        </div>
      </header>

      <div className="metric-grid">
        <Metric icon={<GitGraph size={19} />} label="Public repos" value={report.public_repos} />
        <Metric icon={<Star size={19} />} label="Stars earned" value={report.total_stars} />
        <Metric icon={<GitFork size={19} />} label="Forks" value={report.total_forks} />
        <Metric icon={<Activity size={19} />} label="Active repos" value={report.active_repos} />
      </div>

      <div className="insight-layout">
        <article className="report-panel">
          <div className="panel-title">
            <Brain size={20} />
            <h3>AI developer report</h3>
          </div>
          <p>{report.ai_summary}</p>
        </article>

        <InsightList icon={<Zap size={19} />} title="Built this week" items={report.built_this_week} />
        <InsightList
          icon={<Activity size={19} />}
          title="Technologies practiced"
          items={report.practiced_technologies}
        />
        <InsightList
          icon={<Target size={19} />}
          title="Next focus"
          items={report.next_topics}
        />
      </div>

      <div className="chart-grid">
        <ChartPanel title="7-day project activity">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={report.activity}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Primary languages">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={languageData} layout="vertical" margin={{ left: 24 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={88} />
              <Tooltip />
              <Bar dataKey="repos" fill="#14b8a6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <section className="repo-list">
        <div className="section-heading">
          <h3>Recent repositories</h3>
          <span>{report.recent_repos.length} imported</span>
        </div>
        <div className="repo-grid">
          {report.recent_repos.map((repo) => (
            <a className="repo-card" href={repo.url} target="_blank" rel="noreferrer" key={repo.name}>
              <strong>{repo.name}</strong>
              <p>{repo.description ?? "No description yet."}</p>
              <div>
                <span>{repo.language ?? "Mixed"}</span>
                <span>{repo.stars} stars</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </section>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <article className="metric-card">
      {icon}
      <span>{label}</span>
      <strong>{value.toLocaleString()}</strong>
    </article>
  );
}

function InsightList({ icon, title, items }: { icon: ReactNode; title: string; items: string[] }) {
  return (
    <article className="insight-card">
      <div className="panel-title">
        {icon}
        <h3>{title}</h3>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

function ChartPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="chart-panel">
      <h3>{title}</h3>
      {children}
    </article>
  );
}
