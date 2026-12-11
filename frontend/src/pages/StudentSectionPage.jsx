import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalmLoader, DifficultyBadge, Expander, cleanTestTitle } from '../components/UiPrimitives.jsx';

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
            className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {test.topicLabel}
          </span>
          <DifficultyBadge difficulty={test.difficulty} />
        </div>

        <h3 className="mt-3 font-serif-display text-lg font-semibold text-[var(--text-primary)]">
          {cleanTestTitle(test.title)}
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
          onClick={() => onAction(test)}
          className={status === 'submitted' ? 'btn-secondary !h-9 !px-3.5 !text-xs' : 'btn-primary !h-9 !px-3.5 !text-xs'}
        >
          {busyId === test._id ? 'Opening...' : ctaLabel}
        </button>
      </div>
    </div>
  );
}

// Mobile sticky card deck: each card glides on top as the previous card gently scales and vanishes.
function MobileStackedTests({ tests, busyId, onAction }) {
  const slotRefs = useRef([]);
  const cardRefs = useRef([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || tests.length <= 1) return;

    let rafId = 0;

    const updateStack = () => {
      rafId = 0;
      const lastIndex = tests.length - 1;
      for (let i = 0; i < tests.length; i += 1) {
        const cardEl = cardRefs.current[i];
        const slotEl = slotRefs.current[i];
        if (!cardEl || !slotEl) continue;

        if (i === lastIndex) {
          cardEl.style.opacity = '1';
          cardEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
          cardEl.style.pointerEvents = 'auto';
          continue;
        }

        const nextSlot = slotRefs.current[i + 1];
        if (!nextSlot) continue;

        const slotRect = slotEl.getBoundingClientRect();
        const nextRect = nextSlot.getBoundingClientRect();
        const overlap = slotRect.bottom - nextRect.top;

        if (overlap <= 0) {
          cardEl.style.opacity = '1';
          cardEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
          cardEl.style.pointerEvents = 'auto';
        } else {
          const span = Math.max(slotRect.height * 0.85, 1);
          const progress = Math.min(Math.max(overlap / span, 0), 1);
          const scale = (1 - progress * 0.065).toFixed(4);
          const shiftY = (-(progress * 10)).toFixed(1);
          const opacity = Math.max(0, 1 - progress * 1.1).toFixed(3);

          cardEl.style.opacity = opacity;
          cardEl.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
          cardEl.style.pointerEvents = progress > 0.6 ? 'none' : 'auto';
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [tests]);

  return (
    <div className="space-y-6 pb-4 md:hidden">
      {tests.map((test, idx) => (
        <div
          key={test._id}
          ref={(el) => {
            slotRefs.current[idx] = el;
          }}
          style={{ top: '4.75rem', zIndex: idx + 1 }}
          className="sticky"
        >
          <div
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="stack-deck-card"
          >
            <TestCard test={test} idx={idx} busyId={busyId} onAction={onAction} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Unified Practice & Scheduled Tests page with mobile scroll-stacked cards and md+ grid.
export default function StudentSectionPage() {
  const { topics, tests, loading, error, busyId, handleTestAction, requestCustomExam } = useOutletContext();
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [form, setForm] = useState({
    topicLabel: '',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 10,
  });

  const filteredTests = tests.filter((t) => {
    if (selectedTopic !== 'all' && t.topicKey !== selectedTopic) return false;
    return true;
  });

  function handleCustomSubmit(e) {
    e.preventDefault();
    if (!form.topicLabel.trim()) return;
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
          Pick any subject, difficulty, and question count—or start a scheduled assessment below.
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
        title="Create a Custom Practice Test"
        subtitle="Enter any subject and pick your difficulty, question count, and time limit."
      >
        <form onSubmit={handleCustomSubmit} className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Subject</label>
            <input
              type="text"
              required
              list="unified-subject-suggestions"
              value={form.topicLabel}
              onChange={(e) => setForm({ ...form, topicLabel: e.target.value })}
              placeholder="e.g. Operating Systems, Logical Reasoning..."
              className="input-classic"
            />
            <datalist id="unified-subject-suggestions">
              {topics.map((t) => (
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

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Questions</label>
            <select
              value={form.questionCount}
              onChange={(e) => setForm({ ...form, questionCount: Number(e.target.value) })}
              className="input-classic"
            >
              <option value={5}>5 Questions</option>
              <option value={8}>8 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <div className="sm:col-span-3 lg:col-span-1">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Time</label>
            <select
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
              className="input-classic"
            >
              <option value={5}>5 min</option>
              <option value={10}>10 min</option>
              <option value={15}>15 min</option>
              <option value={20}>20 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-12 lg:col-span-2">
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
          All Subjects
        </button>
        {topics.map((topic) => (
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

      {/* Scheduled tests: smooth sticky vanishing card stack on mobile, multi-column grid on md+ */}
      {filteredTests.length === 0 ? (
        <div className="surface-card animate-enter rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          No scheduled tests match this subject yet. Use "Create a Custom Practice Test" above to begin right away.
        </div>
      ) : (
        <div key={selectedTopic}>
          <MobileStackedTests tests={filteredTests} busyId={busyId} onAction={handleTestAction} />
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
