import { Link, useOutletContext } from 'react-router-dom';
import { CalmLoader, ChalkThoughtBar, CountUp, TopicMasteryWeb } from '../components/UiPrimitives.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FALLBACK_AXES = [
  'Quantitative Analysis',
  'Logical Reasoning',
  'Verbal Aptitude',
  'Data Structures',
  'Operating Systems',
];

// Clean, uncluttered student home showing summary numbers and an interactive 3D Topic Mastery Web.
export default function StudentDashboard() {
  const { user } = useAuth();
  const { topics, attempts, dailyThought, loading, error } = useOutletContext();

  const submittedAttempts = attempts.filter((a) => a.status === 'submitted');
  const avgScore =
    submittedAttempts.length > 0
      ? Math.round(submittedAttempts.reduce((sum, a) => sum + a.percentage, 0) / submittedAttempts.length)
      : 0;

  // Aggregate average and best score per practiced topic (case-insensitive merge).
  const topicLookup = new Map(topics.map((t) => [t.name.toLowerCase(), t.name]));
  const practicedMap = new Map();

  for (const a of submittedAttempts) {
    const rawLabel = (a.test?.topicLabel || 'Other').trim();
    const key = rawLabel.toLowerCase();
    const displayLabel = topicLookup.get(key) || rawLabel;
    const entry = practicedMap.get(key) || { label: displayLabel, totalPct: 0, bestPct: 0, count: 0 };
    entry.totalPct += a.percentage;
    entry.bestPct = Math.max(entry.bestPct, a.percentage);
    entry.count += 1;
    practicedMap.set(key, entry);
  }

  const axes = Array.from(practicedMap.values()).map((entry) => ({
    label: entry.label,
    avgPct: Math.round(entry.totalPct / entry.count),
    bestPct: entry.bestPct,
    count: entry.count,
  }));

  // Ensure at least 5 spokes so the 3D radar web always forms a complete polygon.
  for (const t of topics) {
    if (axes.length >= 6) break;
    if (!practicedMap.has(t.name.toLowerCase())) {
      axes.push({ label: t.name, avgPct: 0, bestPct: 0, count: 0 });
    }
  }
  for (const name of FALLBACK_AXES) {
    if (axes.length >= 5) break;
    if (!axes.some((ax) => ax.label.toLowerCase() === name.toLowerCase())) {
      axes.push({ label: name, avgPct: 0, bestPct: 0, count: 0 });
    }
  }

  const firstName = user?.name?.split(' ')[0] || 'Learner';

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading your overview" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Overview</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          Track your progress across subjects or choose a practice section from the sidebar.
        </p>
      </div>

      {error && (
        <div
          className="rounded-xl border px-4 py-3 text-sm"
          style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
        >
          {error}
        </div>
      )}

      <ChalkThoughtBar thought={dailyThought?.thought} author={dailyThought?.author} />

      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Tests Started', value: attempts.length, color: 'var(--text-primary)' },
          { label: 'Completed', value: submittedAttempts.length, color: 'var(--success)' },
          { label: 'Average Score', value: avgScore, suffix: '%', color: 'var(--accent)' },
        ].map((stat, idx) => (
          <div
            key={stat.label}
            style={{ '--i': idx }}
            className="surface-card animate-enter flex items-baseline gap-2.5 rounded-xl px-4 py-2.5"
          >
            <span className="text-xs font-medium text-[var(--text-secondary)]">{stat.label}</span>
            <span className="text-lg font-semibold" style={{ color: stat.color }}>
              <CountUp value={stat.value} suffix={stat.suffix || ''} />
            </span>
          </div>
        ))}
      </div>

      <section style={{ '--i': 2 }} className="surface-card animate-enter rounded-2xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">Topic Mastery Web</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Drag to rotate 360° or hover any subject to inspect your scores.
            </p>
          </div>
          {practicedMap.size > 0 && (
            <span className="text-xs text-[var(--text-secondary)]">
              {practicedMap.size} {practicedMap.size === 1 ? 'topic' : 'topics'} practiced
            </span>
          )}
        </div>

        <div className="mt-5">
          <TopicMasteryWeb axes={axes.slice(0, 7)} practicedCount={practicedMap.size} />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/dashboard/general"
          style={{ '--i': 3 }}
          className="surface-card surface-interactive animate-enter flex items-center justify-between rounded-2xl p-5"
        >
          <div>
            <p className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">General Aptitude</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Quantitative, logical reasoning, verbal, and applied maths.
            </p>
          </div>
          <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            Open →
          </span>
        </Link>

        <Link
          to="/dashboard/course"
          style={{ '--i': 4 }}
          className="surface-card surface-interactive animate-enter flex items-center justify-between rounded-2xl p-5"
        >
          <div>
            <p className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">Course-Specific</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Subject assessments or custom tests on any course topic.
            </p>
          </div>
          <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
            Open →
          </span>
        </Link>
      </div>
    </div>
  );
}
