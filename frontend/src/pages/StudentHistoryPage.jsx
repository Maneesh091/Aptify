import { useNavigate, useOutletContext } from 'react-router-dom';
import { CalmLoader, MobileFadeStack, cleanTestTitle } from '../components/UiPrimitives.jsx';

// Dedicated responsive Exam History page (stacked cards on mobile, table on md+).
export default function StudentHistoryPage() {
  const { attempts, loading } = useOutletContext();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading exam history" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Records</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">Exam History</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Review your completed assessments or resume an exam still in progress.
        </p>
      </div>

      {attempts.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          You have not started any exams yet.
        </div>
      ) : (
        <>
          {/* Mobile sticky fade-stack cards */}
          <MobileFadeStack
            items={attempts}
            keyExtractor={(a) => a._id}
            renderItem={(a, idx) => {
              const isDone = a.status === 'submitted';
              const statusLabel = isDone ? 'Completed' : a.status === 'in_progress' ? 'In Progress' : 'Ready to Start';
              return (
                <div style={{ '--i': idx }} className="surface-card animate-enter rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--text-primary)]">
                        {a.test?.title ? cleanTestTitle(a.test.title) : 'Removed Test'}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {a.test?.topicLabel || '—'}
                        {a.test?.subtopicLabel ? ` · ${a.test.subtopicLabel}` : ''}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: isDone ? 'var(--success-soft)' : 'var(--warning-soft)',
                        color: isDone ? 'var(--success)' : 'var(--warning)',
                      }}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
                    <span className="font-mono-timer text-xs font-medium text-[var(--text-primary)]">
                      {isDone ? `Score: ${a.score}/${a.totalQuestions} (${a.percentage}%)` : 'Not finished'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(isDone ? `/performance/${a._id}` : `/test/${a._id}`)}
                      className="btn-secondary !h-8 !px-3 !text-xs"
                    >
                      {isDone ? 'View Results' : 'Continue'}
                    </button>
                  </div>
                </div>
              );
            }}
          />

          {/* Desktop table */}
          <div className="surface-card animate-enter hidden overflow-x-auto rounded-2xl md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Test</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Score</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {attempts.map((a) => {
                  const isDone = a.status === 'submitted';
                  const statusLabel = isDone ? 'Completed' : a.status === 'in_progress' ? 'In Progress' : 'Ready to Start';
                  return (
                    <tr key={a._id} className="transition-colors hover:bg-[var(--bg-subtle)]/50">
                      <td className="px-5 py-3.5 font-medium text-[var(--text-primary)]">
                        {a.test?.title ? cleanTestTitle(a.test.title) : 'Removed Test'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                        {a.test?.topicLabel || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{
                            backgroundColor: isDone ? 'var(--success-soft)' : 'var(--warning-soft)',
                            color: isDone ? 'var(--success)' : 'var(--warning)',
                          }}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono-timer text-xs text-[var(--text-primary)]">
                        {isDone ? `${a.score}/${a.totalQuestions} (${a.percentage}%)` : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(isDone ? `/performance/${a._id}` : `/test/${a._id}`)}
                          className="cursor-pointer text-xs font-semibold transition hover:underline"
                          style={{ color: 'var(--accent)' }}
                        >
                          {isDone ? 'View Results' : 'Continue'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
