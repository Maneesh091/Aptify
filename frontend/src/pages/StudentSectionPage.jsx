import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalmLoader, Expander } from '../components/UiPrimitives.jsx';

// Dedicated clean page for General Aptitude or Course-Specific tests + styled custom test expander.
export default function StudentSectionPage({ section }) {
  const { topics, tests, loading, error, busyId, handleTestAction, requestCustomExam } = useOutletContext();
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [form, setForm] = useState({
    topicLabel: '',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 10,
  });

  const isGeneral = section === 'general';
  const sectionTopics = topics.filter((t) => t.section === section);
  const filteredTests = tests.filter((t) => {
    if (t.section !== section) return false;
    if (selectedTopic !== 'all' && t.topicKey !== selectedTopic) return false;
    return true;
  });

  function handleCustomSubmit(e) {
    e.preventDefault();
    if (!form.topicLabel.trim()) return;
    requestCustomExam(section, form);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading tests" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          {isGeneral ? 'Section 1' : 'Section 2'}
        </p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">
          {isGeneral ? 'General Aptitude' : 'Course-Specific'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {isGeneral
            ? 'Practice quantitative, logical, verbal, and mathematical reasoning.'
            : 'Take subject assessments or create a practice test on any course topic.'}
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

      <Expander
        title={isGeneral ? 'Create a Custom Aptitude Test' : 'Create a Custom Course Test'}
        subtitle="Choose a topic, difficulty level, and time limit to practice on demand."
      >
        <form onSubmit={handleCustomSubmit} className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {isGeneral ? 'Aptitude Topic' : 'Course or Subject Name'}
            </label>
            <input
              type="text"
              required
              list="section-topic-suggestions"
              value={form.topicLabel}
              onChange={(e) => setForm({ ...form, topicLabel: e.target.value })}
              placeholder={isGeneral ? 'e.g. Logical Reasoning' : 'e.g. Operating Systems'}
              className="input-classic"
            />
            <datalist id="section-topic-suggestions">
              {sectionTopics.map((t) => (
                <option key={t._id} value={t.name} />
              ))}
            </datalist>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Difficulty</label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              className="input-classic"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Length</label>
            <select
              value={`${form.questionCount}-${form.durationMinutes}`}
              onChange={(e) => {
                const [q, d] = e.target.value.split('-').map(Number);
                setForm({ ...form, questionCount: q, durationMinutes: d });
              }}
              className="input-classic"
            >
              <option value="5-10">5 Questions · 10 min</option>
              <option value="8-15">8 Questions · 15 min</option>
              <option value="10-20">10 Questions · 20 min</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-2">
            <button type="submit" disabled={busyId === 'custom-launch'} className="btn-primary w-full">
              {busyId === 'custom-launch' ? 'Starting...' : 'Start Test'}
            </button>
          </div>
        </form>
      </Expander>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedTopic('all')}
          className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition"
          style={
            selectedTopic === 'all'
              ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-canvas)', borderColor: 'var(--text-primary)' }
              : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', borderColor: 'var(--border-hairline)' }
          }
        >
          All Topics
        </button>
        {sectionTopics.map((topic) => (
          <button
            key={topic._id}
            type="button"
            onClick={() => {
              setSelectedTopic(topic.slug);
              setForm((prev) => ({ ...prev, topicLabel: topic.name }));
            }}
            className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition"
            style={
              selectedTopic === topic.slug
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'var(--accent)' }
                : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', borderColor: 'var(--border-hairline)' }
            }
          >
            {topic.name}
          </button>
        ))}
      </div>

      {filteredTests.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          No published tests found for this topic. Use "Create a Custom Test" above to practice right away.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTests.map((test, idx) => {
            const status = test.myAttempt?.status;
            const ctaLabel =
              status === 'submitted'
                ? 'View Results'
                : status === 'in_progress'
                ? 'Continue Test'
                : 'Start Test';

            return (
              <div
                key={test._id}
                style={{ '--i': idx }}
                className="surface-card surface-interactive animate-enter flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {test.topicLabel}
                    </span>
                    <span className="text-[11px] font-medium capitalize text-[var(--text-secondary)]">
                      {test.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif-display text-lg font-semibold text-[var(--text-primary)]">
                    {test.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {test.description || `Timed ${test.topicLabel} practice assessment.`}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="surface-subtle rounded-lg px-2.5 py-1">{test.questionCount} questions</span>
                    <span className="surface-subtle rounded-lg px-2.5 py-1">{test.durationMinutes} min</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                  {status === 'submitted' ? (
                    <span className="font-mono-timer text-xs font-semibold" style={{ color: 'var(--success)' }}>
                      {test.myAttempt.score}/{test.myAttempt.totalQuestions} ({test.myAttempt.percentage}%)
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">One attempt</span>
                  )}

                  <button
                    disabled={busyId === test._id}
                    onClick={() => handleTestAction(test)}
                    className={status === 'submitted' ? 'btn-secondary !h-9 !px-3.5 !text-xs' : 'btn-primary !h-9 !px-3.5 !text-xs'}
                  >
                    {busyId === test._id ? 'Opening...' : ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
