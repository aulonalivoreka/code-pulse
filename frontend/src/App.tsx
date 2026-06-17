import { FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity,
  Brain,
  FileCode2,
  GitCommitHorizontal,
  GitFork,
  GitGraph,
  Loader2,
  Minus,
  Plus,
  Star,
  Target,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analyzeGitHubUser, getSavedReport, getSavedReports, ProgressReport, SavedReportSummary } from "./api";

const sampleCards = [
  "What you built this week",
  "Technologies practiced",
  "Improvement signals",
  "Next focus topics",
];

export function App() {
  const [username, setUsername] = useState("torvalds");
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [savedReports, setSavedReports] = useState<SavedReportSummary[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    void refreshSavedReports();
  }, []);

  async function refreshSavedReports() {
    try {
      const data = await getSavedReports();
      setSavedReports(data);
    } catch {
      setSavedReports([]);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await analyzeGitHubUser(username.trim());
      setReport(data);
      await refreshSavedReports();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadSavedReport(reportId: number) {
    setHistoryLoading(true);
    setError("");

    try {
      const data = await getSavedReport(reportId);
      setReport(data);
      setUsername(data.username);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load that report.");
    } finally {
      setHistoryLoading(false);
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

      <HistoryPanel
        reports={savedReports}
        activeReportId={report?.report_id ?? null}
        loading={historyLoading}
        onSelect={handleLoadSavedReport}
      />

      {report ? <Dashboard report={report} /> : <EmptyState />}
    </main>
  );
}

function HistoryPanel({
  reports,
  activeReportId,
  loading,
  onSelect,
}: {
  reports: SavedReportSummary[];
  activeReportId: number | null;
  loading: boolean;
  onSelect: (reportId: number) => void;
}) {
  if (reports.length === 0) {
    return null;
  }

  return (
    <section className="history-panel">
      <div className="section-heading">
        <h3>Saved reports</h3>
        <span>{reports.length} snapshots</span>
      </div>
      <div className="history-strip">
        {reports.map((saved) => (
          <button
            className={saved.id === activeReportId ? "history-card active" : "history-card"}
            disabled={loading}
            key={saved.id}
            onClick={() => onSelect(saved.id)}
          >
            <img src={saved.avatar_url} alt="" />
            <span>
              <strong>{saved.display_name ?? saved.username}</strong>
              <small>{formatDate(saved.generated_at)}</small>
            </span>
            <em>{saved.total_commits} commits</em>
          </button>
        ))}
      </div>
    </section>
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
          <p className="generated-at">Saved {formatDate(report.generated_at)}</p>
        </div>
      </header>

      <div className="metric-grid">
        <Metric icon={<GitGraph size={19} />} label="Public repos" value={report.public_repos} />
        <Metric icon={<Star size={19} />} label="Stars earned" value={report.total_stars} />
        <Metric icon={<GitCommitHorizontal size={19} />} label="Week commits" value={report.total_commits} />
        <Metric icon={<Activity size={19} />} label="Active repos" value={report.active_repos} />
      </div>

      <div className="metric-grid code-metrics">
        <Metric icon={<Plus size={19} />} label="Additions" value={report.total_additions} />
        <Metric icon={<Minus size={19} />} label="Deletions" value={report.total_deletions} />
        <Metric icon={<FileCode2 size={19} />} label="Files changed" value={report.total_files_changed} />
        <Metric icon={<GitFork size={19} />} label="Forks" value={report.total_forks} />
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
        <ChartPanel title="7-day commit activity">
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

      <section className="commit-list">
        <div className="section-heading">
          <h3>Recent commits</h3>
          <span>{report.recent_commits.length} imported</span>
        </div>
        {report.recent_commits.length > 0 ? (
          <div className="commit-grid">
            {report.recent_commits.map((commit) => (
              <a className="commit-card" href={commit.url} target="_blank" rel="noreferrer" key={`${commit.repo}-${commit.sha}`}>
                <div>
                  <strong>{commit.message}</strong>
                  <span>{commit.repo} · {commit.sha}</span>
                </div>
                <p>
                  <span>+{commit.additions}</span>
                  <span>-{commit.deletions}</span>
                  <span>{commit.files_changed} files</span>
                </p>
              </a>
            ))}
          </div>
        ) : (
          <article className="empty-commits">
            <GitCommitHorizontal size={20} />
            <p>No public commits were found in the last 7 days for the imported repositories.</p>
          </article>
        )}
      </section>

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

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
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
