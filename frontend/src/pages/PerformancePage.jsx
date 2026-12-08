import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { CalmLoader, CountUp, SlidingTabs } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const REVIEW_FILTERS = [
  { id: 'all', label: 'All Questions' },
  { id: 'correct', label: 'Correct' },
  { id: 'incorrect', label: 'Needs Review' },
];

// Clean editorial performance report with animated accuracy ring and filterable review.
export default function PerformancePage() {
  const { attemptId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState('all');
  const [ringPct, setRingPct] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const backPath = user?.role === 'admin' ? '/admin/students' : '/dashboard';
  const sidebarItems = [
    {
      id: 'report',
      label: 'Test Results',
      icon: 'report',
      onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    },
    {
      id: 'back',
      label: user?.role === 'admin' ? 'Back to Students' : 'Back to Overview',
      icon: 'back',
      onClick: () => navigate(backPath),
    },
  ];

  useEffect(() => {
    api(`/attempts/${attemptId}/result`)
      .then((data) => {
        setResult(data);
        requestAnimationFrame(() => setRingPct(data.percentage));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  if (loading) {
    return (
      <AppShell sidebarItems={sidebarItems} activeSidebarId="report">
        <div className="flex min-h-[70vh] items-center justify-center">
          <CalmLoader label="Loading your results" sublabel="Checking your answers and explanations..." />
        </div>
      </AppShell>
    );
  }

  if (error || !result) {
    return (
      <AppShell sidebarItems={sidebarItems} activeSidebarId="report">
        <div
          className="surface-card mx-auto mt-12 max-w-md rounded-2xl p-6 text-center text-sm"
          style={{ color: 'var(--danger)' }}
        >
          {error || 'Results are not available.'}
        </div>
      </AppShell>
    );
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (ringPct / 100) * circumference;

  const filteredBreakdown = result.breakdown.filter((item) => {
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'incorrect') return !item.isCorrect;
    return true;
  });

  return (
    <AppShell sidebarItems={sidebarItems} activeSidebarId="report">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="animate-enter flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Test Results · {result.test?.topicLabel}
            </p>
            <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">
              {result.test?.title}
            </h1>
          </div>

          <Link to={backPath} className="btn-secondary !h-9 !px-4 !text-xs">
            ← {user?.role === 'admin' ? 'Back to Students' : 'Back to Overview'}
          </Link>
        </div>

        <section
          style={{ '--i': 1 }}
          className="surface-card animate-enter grid items-center gap-6 rounded-2xl p-6 sm:grid-cols-4 sm:p-8"
        >
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  strokeWidth="9"
                  className="fill-none"
                  style={{ stroke: 'var(--bg-subtle)' }}
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  strokeWidth="9"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{
                    stroke: 'var(--success)',
                    transition: 'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="fill-none"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-semibold text-[var(--text-primary)]">
                  <CountUp value={result.percentage} suffix="%" />
                </span>
                <p className="text-[11px] text-[var(--text-secondary)]">Score</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:col-span-3 sm:grid-cols-3">
            <div className="surface-subtle rounded-xl p-4">
              <p className="text-xs text-[var(--text-secondary)]">Correct Answers</p>
              <p className="mt-1.5 text-2xl font-semibold text-[var(--text-primary)]">
                <CountUp value={result.score} />{' '}
                <span className="text-sm font-normal text-[var(--text-secondary)]">/ {result.totalQuestions}</span>
              </p>
            </div>
            <div className="surface-subtle rounded-xl p-4">
              <p className="text-xs text-[var(--text-secondary)]">Time Taken</p>
              <p className="mt-1.5 font-mono-timer text-2xl font-semibold text-[var(--text-primary)]">
                {formatDuration(result.timeTakenSeconds)}
              </p>
            </div>
            <div className="surface-subtle rounded-xl p-4">
              <p className="text-xs text-[var(--text-secondary)]">Completion</p>
              <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                {result.submissionReason === 'timer_expired' ? 'Auto-submitted on time out' : 'Submitted manually'}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">Answer Review</h2>
            <SlidingTabs tabs={REVIEW_FILTERS} value={filter} onChange={setFilter} />
          </div>

          <div key={filter} className="space-y-4">
            {filteredBreakdown.length === 0 ? (
              <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
                No questions match this filter.
              </div>
            ) : (
              filteredBreakdown.map((item, idx) => (
                <div
                  key={item.questionId || idx}
                  style={{ '--i': idx }}
                  className="surface-card animate-enter rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-sm font-semibold leading-relaxed text-[var(--text-primary)] sm:text-base">
                      {idx + 1}. {item.questionText}
                    </h3>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: item.isCorrect ? 'var(--success-soft)' : 'var(--danger-soft)',
                        color: item.isCorrect ? 'var(--success)' : 'var(--danger)',
                      }}
                    >
                      {item.isCorrect ? 'Correct' : item.selectedOptionIndex === null ? 'Skipped' : 'Incorrect'}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {item.options.map((opt, optIdx) => {
                      const isCorrectOpt = optIdx === item.correctOptionIndex;
                      const isSelectedOpt = optIdx === item.selectedOptionIndex;
                      return (
                        <div
                          key={optIdx}
                          className="rounded-xl border px-3.5 py-2.5 text-xs"
                          style={
                            isCorrectOpt
                              ? {
                                  borderColor: 'var(--success)',
                                  backgroundColor: 'var(--success-soft)',
                                  color: 'var(--success)',
                                  fontWeight: 600,
                                }
                              : isSelectedOpt
                              ? {
                                  borderColor: 'var(--danger)',
                                  backgroundColor: 'var(--danger-soft)',
                                  color: 'var(--danger)',
                                }
                              : {
                                  borderColor: 'var(--border-hairline)',
                                  backgroundColor: 'var(--bg-canvas)',
                                  color: 'var(--text-secondary)',
                                }
                          }
                        >
                          <span className="mr-2 font-mono-timer font-semibold">{String.fromCharCode(65 + optIdx)}.</span>
                          {opt}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="surface-subtle mt-3 rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">Note: </span>
                      {item.explanation}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
