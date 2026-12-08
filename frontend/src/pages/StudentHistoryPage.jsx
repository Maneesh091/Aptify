import { useNavigate, useOutletContext } from 'react-router-dom';
import { CalmLoader } from '../components/UiPrimitives.jsx';

// Dedicated page displaying the student's completed and in-progress exams.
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
        <div className="surface-card animate-enter overflow-x-auto rounded-2xl">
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
                      {a.test?.title || 'Removed Test'}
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
                        {isDone ? 'View Results →' : 'Continue →'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
