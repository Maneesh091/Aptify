import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import UserAvatar from '../components/UserAvatar.jsx';
import { CalmLoader, MobileFadeStack, TopicMasteryPlot, cleanTestTitle } from '../components/UiPrimitives.jsx';

// Dedicated Admin Students page with animated average-score plot, search, and detail modal.
export default function AdminStudentsPage() {
  const { students, loading } = useOutletContext();
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!selectedStudent) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') setSelectedStudent(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedStudent]);

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const studentPlotItems = students
    .filter((s) => s.avgPercentage !== null)
    .sort((a, b) => b.avgPercentage - a.avgPercentage)
    .slice(0, 6)
    .map((s) => ({
      label: s.name,
      value: s.avgPercentage,
      meta: `${s.completedCount} ${s.completedCount === 1 ? 'test' : 'tests'}`,
    }));

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading student records" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Directory</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">Students</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          View student participation, average scores, and individual test reports.
        </p>
      </div>

      <section style={{ '--i': 1 }} className="surface-card animate-enter rounded-2xl p-6">
        <h2 className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">Student Averages</h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Average score across students who have completed at least one test.
        </p>
        <div className="mt-5">
          <TopicMasteryPlot
            items={studentPlotItems}
            emptyMessage="No students have completed a test yet."
          />
        </div>
      </section>

      <div className="space-y-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students by name or email..."
          className="input-classic w-full sm:max-w-md"
        />

        {/* Mobile sticky fade-stack student cards */}
        {filteredStudents.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-sm text-[var(--text-secondary)] md:hidden">
            No matching students found.
          </div>
        ) : (
          <MobileFadeStack
            items={filteredStudents}
            keyExtractor={(student) => student._id}
            renderItem={(student, idx) => (
              <div style={{ '--i': idx }} className="surface-card animate-enter space-y-3 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar name={student.name} avatar={student.avatar} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--text-primary)]">{student.name}</p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">{student.email}</p>
                    </div>
                  </div>
                  <span
                    className="font-mono-timer shrink-0 text-sm font-semibold"
                    style={{ color: 'var(--success)' }}
                  >
                    {student.avgPercentage !== null ? `${student.avgPercentage}%` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-xs">
                  <span className="font-mono-timer text-[var(--text-secondary)]">
                    {student.enrolledCount} started · {student.completedCount} completed
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(student)}
                    className="btn-secondary !h-8 !px-3 !text-xs"
                  >
                    View History
                  </button>
                </div>
              </div>
            )}
          />
        )}

        {/* Desktop students table */}
        <div className="surface-card hidden overflow-x-auto rounded-2xl md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Started</th>
                <th className="px-5 py-3.5">Completed</th>
                <th className="px-5 py-3.5">Average</th>
                <th className="px-5 py-3.5 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-[var(--text-secondary)]">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student._id} className="transition-colors hover:bg-[var(--bg-subtle)]/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={student.name} avatar={student.avatar} size="sm" />
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{student.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono-timer text-xs">{student.enrolledCount}</td>
                    <td className="px-5 py-3.5 font-mono-timer text-xs">{student.completedCount}</td>
                    <td className="px-5 py-3.5 font-mono-timer text-xs font-semibold" style={{ color: 'var(--success)' }}>
                      {student.avgPercentage !== null ? `${student.avgPercentage}%` : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(student)}
                        className="cursor-pointer text-xs font-semibold transition hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <div
          onClick={() => setSelectedStudent(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card animate-modal max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <UserAvatar name={selectedStudent.name} avatar={selectedStudent.avatar} size="lg" />
                <div>
                  <h3 className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">
                    {selectedStudent.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">{selectedStudent.email}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedStudent(null)} className="btn-secondary !h-8 !px-3 !text-xs">
                Close
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {selectedStudent.attempts.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">No test records yet.</p>
              ) : (
                selectedStudent.attempts.map((a) => (
                  <div
                    key={a._id}
                    className="surface-subtle flex flex-col gap-2 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {a.test?.title ? cleanTestTitle(a.test.title) : 'Test'}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {a.test?.topicLabel} · {a.status === 'submitted' ? 'Completed' : 'In Progress'}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      {a.status === 'submitted' ? (
                        <>
                          <p className="font-mono-timer text-sm font-semibold" style={{ color: 'var(--success)' }}>
                            {a.score}/{a.totalQuestions} ({a.percentage}%)
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate(`/performance/${a._id}`)}
                            className="mt-1 cursor-pointer text-xs font-semibold hover:underline"
                            style={{ color: 'var(--accent)' }}
                          >
                            Full Report
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-medium" style={{ color: 'var(--warning)' }}>
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
