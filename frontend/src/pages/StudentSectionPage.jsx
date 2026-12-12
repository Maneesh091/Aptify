import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalmLoader,
  DifficultyBadge,
  MobileFadeStack,
  SelectField,
  SubjectSubtopicPicker,
  cleanTestTitle,
} from '../components/UiPrimitives.jsx';

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const QUESTION_COUNT_OPTIONS = [
  { value: 5, label: '5 Questions' },
  { value: 8, label: '8 Questions' },
  { value: 10, label: '10 Questions' },
  { value: 15, label: '15 Questions' },
  { value: 20, label: '20 Questions' },
];

const DURATION_OPTIONS = [
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 20, label: '20 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
];

function TestCard({ test, idx, busyId, onAction, animateEntrance = true }) {
  const status = test.myAttempt?.status;
  const ctaLabel =
    status === 'submitted'
      ? 'View Results'
      : status === 'in_progress'
      ? 'Continue Test'
      : 'Start Test';

  return (
    <div
      style={animateEntrance ? { '--i': idx } : undefined}
      className={`surface-card surface-interactive flex flex-col justify-between rounded-2xl p-5 ${
        animateEntrance ? 'animate-enter' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className="truncate rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {test.topicLabel}
          </span>
          <DifficultyBadge difficulty={test.difficulty} />
        </div>

        <h3 className="mt-3 font-serif-display text-lg font-semibold text-[var(--text-primary)]">
          {cleanTestTitle(test.title)}
        </h3>
        {test.subtopicLabel && (
          <p className="mt-0.5 text-xs font-medium text-[var(--text-secondary)]">{test.subtopicLabel}</p>
        )}
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
          {test.description || `Timed ${test.subtopicLabel || test.topicLabel} practice assessment.`}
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
          onClick={() => onAction(test)}
          className={status === 'submitted' ? 'btn-secondary !h-9 !px-3.5 !text-xs' : 'btn-primary !h-9 !px-3.5 !text-xs'}
        >
          {busyId === test._id ? 'Opening...' : ctaLabel}
        </button>
      </div>
    </div>
  );
}

// Unified Practice & Scheduled Tests page with direct Core Subject + Subtopic selector and mobile stacked cards.
export default function StudentSectionPage() {
  const { topics, tests, loading, error, setError, busyId, handleTestAction, requestCustomExam } = useOutletContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({
    topicLabel: '',
    subtopicLabel: '',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 10,
  });

  const queryTokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filteredTests = tests.filter((t) => {
    if (queryTokens.length === 0) return true;
    const subjectAcronym = (t.topicLabel || '')
      .split(/[\s&,/()-]+/)
      .filter((w) => w && !['and', 'of', 'the', 'in', 'for'].includes(w.toLowerCase()))
      .map((w) => w[0].toLowerCase())
      .join('');
    const haystack = [
      t.topicLabel || '',
      subjectAcronym,
      t.subtopicLabel || '',
      t.difficulty || '',
      cleanTestTitle(t.title) || '',
    ]
      .join(' ')
      .toLowerCase();
    return queryTokens.every((token) => haystack.includes(token));
  });

  function handleCustomSubmit(e) {
    e.preventDefault();
    if (!form.topicLabel || !form.subtopicLabel) {
      setError?.('Please select both a Core Subject and a Subtopic from the suggested list.');
      return;
    }
    setError?.('');
    requestCustomExam(form);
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
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Practice</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">
          Practice & Scheduled Tests
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Type to find a core subject and subtopic from the catalog, pick your difficulty, and start right away.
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

      {/* Direct open custom practice card (no expander wrapper) */}
      <section style={{ '--i': 1 }} className="surface-card animate-enter rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">
            Create a Custom Practice Test
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Search any Core Subject and select a matching Subtopic to generate targeted questions.
          </p>
        </div>

        <form onSubmit={handleCustomSubmit} className="grid grid-cols-12 gap-3.5">
          <SubjectSubtopicPicker
            topics={topics}
            topicLabel={form.topicLabel}
            subtopicLabel={form.subtopicLabel}
            onChangeTopic={(val) => setForm((prev) => ({ ...prev, topicLabel: val }))}
            onChangeSubtopic={(val) => setForm((prev) => ({ ...prev, subtopicLabel: val }))}
            strict
            subjectSpanClass="col-span-12 sm:col-span-6"
            subtopicSpanClass="col-span-12 sm:col-span-6"
          />

          <div className="col-span-12 sm:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Difficulty</label>
            <SelectField
              value={form.difficulty}
              onChange={(val) => setForm({ ...form, difficulty: val })}
              options={DIFFICULTY_OPTIONS}
            />
          </div>

          <div className="col-span-6 sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Questions</label>
            <SelectField
              value={form.questionCount}
              onChange={(val) => setForm({ ...form, questionCount: Number(val) })}
              options={QUESTION_COUNT_OPTIONS}
            />
          </div>

          <div className="col-span-6 sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Time Limit</label>
            <SelectField
              value={form.durationMinutes}
              onChange={(val) => setForm({ ...form, durationMinutes: Number(val) })}
              options={DURATION_OPTIONS}
            />
          </div>

          <div className="col-span-12 flex items-end sm:col-span-2">
            <button
              type="submit"
              disabled={busyId === 'custom-launch' || !form.topicLabel || !form.subtopicLabel}
              className="btn-primary w-full"
            >
              {busyId === 'custom-launch' ? 'Starting...' : 'Start Test'}
            </button>
          </div>
        </form>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <svg
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.75}
            stroke="currentColor"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by core subject, subtopic, or difficulty..."
            aria-label="Filter scheduled tests by core subject, subtopic, or difficulty"
            className={`input-classic !pl-10 ${searchQuery ? '!pr-9' : ''}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-xs text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          )}
        </div>

        <p className="font-mono-timer text-xs text-[var(--text-muted)]">
          {searchQuery.trim() ? `${filteredTests.length} of ${tests.length} tests` : `${tests.length} scheduled tests`}
        </p>
      </div>

      {/* Scheduled tests: smooth sticky vanishing card stack on mobile, multi-column grid on md+ */}
      {filteredTests.length === 0 ? (
        <div className="surface-card animate-enter rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          {searchQuery.trim()
            ? `No scheduled tests match "${searchQuery.trim()}". Try another subject, subtopic, or difficulty.`
            : 'No scheduled tests available yet. Select a Core Subject and Subtopic above to begin right away.'}
        </div>
      ) : (
        <div>
          <MobileFadeStack
            items={filteredTests}
            keyExtractor={(test) => test._id}
            renderItem={(test, idx) => (
              <TestCard test={test} idx={idx} busyId={busyId} onAction={handleTestAction} />
            )}
          />
          <div className="hidden md:grid md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {filteredTests.map((test, idx) => (
              <TestCard key={test._id} test={test} idx={idx} busyId={busyId} onAction={handleTestAction} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
