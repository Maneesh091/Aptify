import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { CalmLoader, CountUp, QuestionStem, SlidingTabs, cleanTestTitle } from '../components/UiPrimitives.jsx';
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
  const [barsReady, setBarsReady] = useState(false);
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
        requestAnimationFrame(() => {
          setRingPct(data.percentage);
          setBarsReady(true);
        });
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

  const total = result.totalQuestions || result.breakdown.length || 1;
  const correctCount = result.score ?? result.breakdown.filter((b) => b.isCorrect).length;
  const skippedCount = result.breakdown.filter(
    (b) => b.selectedOptionIndex === null || b.selectedOptionIndex === undefined
  ).length;
  const incorrectCount = Math.max(0, total - correctCount - skippedCount);

  const tier =
    result.percentage >= 80
      ? { color: 'var(--success)', soft: 'var(--success-soft)', label: 'Excellent' }
      : result.percentage >= 50
      ? { color: 'var(--warning)', soft: 'var(--warning-soft)', label: 'Good Effort' }
      : { color: 'var(--danger)', soft: 'var(--danger-soft)', label: 'Needs Review' };

  const correctPct = barsReady ? (correctCount / total) * 100 : 0;
  const incorrectPct = barsReady ? (incorrectCount / total) * 100 : 0;
  const skippedPct = barsReady ? (skippedCount / total) * 100 : 0;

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
              {result.test?.subtopicLabel ? ` · ${result.test.subtopicLabel}` : ''}
            </p>
            <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">
              {cleanTestTitle(result.test?.title)}
            </h1>
          </div>

          <Link to={backPath} className="btn-secondary !h-9 !px-4 !text-xs">
            {user?.role === 'admin' ? 'Back to Students' : 'Back to Overview'}
          </Link>
        </div>

        <section
          style={{ '--i': 1 }}
          className="surface-card animate-enter flex flex-col gap-6 rounded-2xl p-5 sm:grid sm:grid-cols-12 sm:items-center sm:gap-8 sm:p-7"
        >
          <div className="flex flex-col items-center justify-center sm:col-span-4">
            <div className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
              <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  strokeWidth="10"
                  className="fill-none"
                  style={{ stroke: 'var(--bg-subtle)' }}
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{
                    stroke: tier.color,
                    transition: 'stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="fill-none"
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-mono-timer text-2xl font-bold text-[var(--text-primary)] sm:text-[1.75rem]">
                  <CountUp value={result.percentage} suffix="%" />
                </span>
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">Score</p>
              </div>
            </div>
            <span
              className="mt-2.5 rounded-full px-3 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: tier.soft, color: tier.color }}
            >
              {tier.label}
            </span>
          </div>

          <div className="space-y-4 sm:col-span-8">
            <div className="surface-subtle rounded-xl p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">Score Breakdown</span>
                <span className="font-mono-timer font-medium text-[var(--text-secondary)]">
                  {correctCount} of {total} correct
                </span>
              </div>

              <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                {correctPct > 0 && (
                  <div
                    className="h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: `${correctPct}%`,
                      backgroundColor: 'var(--success)',
                    }}
                  />
                )}
                {incorrectPct > 0 && (
                  <div
                    className="h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: `${incorrectPct}%`,
                      backgroundColor: 'var(--danger)',
                    }}
                  />
                )}
                {skippedPct > 0 && (
                  <div
                    className="h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      width: `${skippedPct}%`,
                      backgroundColor: 'var(--text-muted)',
                    }}
                  />
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--success)' }} />
                  {correctCount} Correct
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--danger)' }} />
                  {incorrectCount} Incorrect
                </span>
                {skippedCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--text-muted)' }} />
                    {skippedCount} Skipped
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="surface-subtle rounded-xl p-3.5 sm:p-4">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">Correct Answers</p>
                <p className="mt-1 font-mono-timer text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  <CountUp value={result.score} />{' '}
                  <span className="text-xs font-normal text-[var(--text-secondary)] sm:text-sm">
                    / {result.totalQuestions}
                  </span>
                </p>
              </div>
              <div className="surface-subtle rounded-xl p-3.5 sm:p-4">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">Time Taken</p>
                <p className="mt-1 font-mono-timer text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                  {formatDuration(result.timeTakenSeconds)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <span>Completion</span>
              <span className="font-medium text-[var(--text-primary)]">
                {result.submissionReason === 'timer_expired' ? 'Auto-submitted on time out' : 'Submitted manually'}
              </span>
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
                    <div className="min-w-0 flex-1">
                      <span className="font-mono-timer text-[11px] font-semibold text-[var(--text-secondary)]">
                        Question {idx + 1}
                      </span>
                      <div className="mt-1">
                        <QuestionStem
                          text={item.questionText}
                          textClassName="text-sm font-semibold leading-relaxed text-[var(--text-primary)] sm:text-base"
                          compact
                        />
                      </div>
                    </div>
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
