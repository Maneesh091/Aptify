import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Timer from '../components/Timer.jsx';
import { CalmLoader, ConfirmDialog, Expander, QuestionStem, ThemeToggle, cleanTestTitle } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

const FONT_STEM_CLASSES = ['text-xl sm:text-2xl', 'text-2xl sm:text-[1.65rem]', 'text-[1.65rem] sm:text-3xl'];
const FONT_OPT_CLASSES = ['text-sm', 'text-base', 'text-[17px]'];

// Distraction-free timed exam runner with Mark for Review, Clear Choice, Option Elimination, live counts, and palette filters.
export default function TestRunnerPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [markedIds, setMarkedIds] = useState(() => {
    try {
      const saved = sessionStorage.getItem(`aptify_marked_${attemptId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [eliminated, setEliminated] = useState(() => {
    try {
      const saved = sessionStorage.getItem(`aptify_elim_${attemptId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [paletteFilter, setPaletteFilter] = useState('all');
  const [textScale, setTextScale] = useState(0);
  const [saveState, setSaveState] = useState('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      sessionStorage.setItem(`aptify_marked_${attemptId}`, JSON.stringify(markedIds));
    } catch {
      // Ignore storage quota issues.
    }
  }, [attemptId, markedIds]);

  useEffect(() => {
    try {
      sessionStorage.setItem(`aptify_elim_${attemptId}`, JSON.stringify(eliminated));
    } catch {
      // Ignore storage quota issues.
    }
  }, [attemptId, eliminated]);

  useEffect(() => {
    let active = true;
    api(`/attempts/${attemptId}/start`, { method: 'POST' })
      .then((data) => {
        if (!active) return;
        setExam(data);
        const restored = {};
        for (const a of data.answers || []) {
          restored[String(a.questionId)] = a.selectedOptionIndex;
        }
        setAnswers(restored);
      })
      .catch((err) => {
        if (!active) return;
        if (err.data?.expired || err.data?.attemptId) {
          navigate(`/performance/${attemptId}`, { replace: true });
          return;
        }
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attemptId, navigate]);

  const toAnswerPayload = (mapObj) =>
    Object.entries(mapObj).map(([questionId, selectedOptionIndex]) => ({
      questionId,
      selectedOptionIndex,
    }));

  const persistAnswerDelta = useCallback(
    async (questionId, selectedOptionIndex) => {
      setSaveState('saving');
      try {
        await api(`/attempts/${attemptId}/answers`, {
          method: 'PATCH',
          body: { answers: [{ questionId, selectedOptionIndex }] },
        });
        setSaveState('saved');
      } catch (err) {
        if (err.data?.expired) {
          navigate(`/performance/${attemptId}`, { replace: true });
          return;
        }
        setSaveState('error');
      }
    },
    [attemptId, navigate]
  );

  const handleSelectOption = useCallback(
    (questionId, optionIndex) => {
      setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
      setEliminated((prev) => {
        if (!prev[questionId]?.[optionIndex]) return prev;
        return { ...prev, [questionId]: { ...prev[questionId], [optionIndex]: false } };
      });
      persistAnswerDelta(questionId, optionIndex);
    },
    [persistAnswerDelta]
  );

  const handleClearChoice = useCallback(
    (questionId) => {
      setAnswers((prev) => {
        if (prev[questionId] === undefined) return prev;
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      persistAnswerDelta(questionId, null);
    },
    [persistAnswerDelta]
  );

  const toggleMarkForReview = useCallback((questionId) => {
    setMarkedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const toggleEliminateOption = useCallback((questionId, optionIndex) => {
    setEliminated((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        [optionIndex]: !prev[questionId]?.[optionIndex],
      },
    }));
  }, []);

  const handleSubmit = useCallback(
    async (reason = 'manual') => {
      if (submitting) return;
      setSubmitting(true);
      try {
        await api(`/attempts/${attemptId}/submit`, {
          method: 'POST',
          body: { answers: toAnswerPayload(answers), reason },
        });
        sessionStorage.removeItem(`aptify_marked_${attemptId}`);
        sessionStorage.removeItem(`aptify_elim_${attemptId}`);
        navigate(`/performance/${attemptId}`, { replace: true });
      } catch (err) {
        setError(err.message);
        setSubmitting(false);
        setConfirmSubmit(false);
      }
    },
    [answers, attemptId, navigate, submitting]
  );

  const questions = exam?.questions || [];
  const currentQuestion = questions[currentIdx];

  useEffect(() => {
    if (!exam || !currentQuestion || confirmSubmit) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMarkForReview(currentQuestion._id);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        if (optIdx < currentQuestion.options.length) {
          handleSelectOption(currentQuestion._id, optIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exam, currentQuestion, currentIdx, questions.length, handleSelectOption, toggleMarkForReview, confirmSubmit]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4">
        <CalmLoader label="Preparing your test" sublabel="Setting up your questions and timer..." />
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4">
        <div className="surface-card w-full max-w-md rounded-2xl p-6 text-center">
          <p className="break-words text-sm" style={{ color: 'var(--danger)' }}>
            {error || 'Unable to load this test.'}
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary mt-4">
            Back to Overview
          </button>
        </div>
      </div>
    );
  }

  const answeredCount = questions.filter((q) => answers[q._id] !== undefined).length;
  const unansweredCount = questions.length - answeredCount;
  const markedCount = questions.filter((q) => markedIds[q._id]).length;
  const progressPct = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const isCurrentMarked = Boolean(currentQuestion && markedIds[currentQuestion._id]);
  const hasCurrentAnswer = currentQuestion && answers[currentQuestion._id] !== undefined;

  const filteredQuestions = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => {
      if (paletteFilter === 'unanswered') return answers[q._id] === undefined;
      if (paletteFilter === 'marked') return Boolean(markedIds[q._id]);
      return true;
    });

  function jumpToNextMatching(predicate) {
    if (!questions.length) return;
    for (let step = 1; step <= questions.length; step += 1) {
      const targetIdx = (currentIdx + step) % questions.length;
      if (predicate(questions[targetIdx])) {
        setCurrentIdx(targetIdx);
        return;
      }
    }
  }

  const navigatorContent = (
    <>
      <div className="grid grid-cols-3 gap-2">
        <div className="surface-subtle rounded-xl px-2.5 py-2 text-center">
          <p className="font-mono-timer text-base font-semibold" style={{ color: 'var(--success)' }}>
            {answeredCount}
          </p>
          <p className="text-[10px] font-medium text-[var(--text-secondary)]">Answered</p>
        </div>
        <div className="surface-subtle rounded-xl px-2.5 py-2 text-center">
          <p className="font-mono-timer text-base font-semibold text-[var(--text-primary)]">{unansweredCount}</p>
          <p className="text-[10px] font-medium text-[var(--text-secondary)]">Unanswered</p>
        </div>
        <div className="surface-subtle rounded-xl px-2.5 py-2 text-center">
          <p className="font-mono-timer text-base font-semibold" style={{ color: 'var(--warning)' }}>
            {markedCount}
          </p>
          <p className="text-[10px] font-medium text-[var(--text-secondary)]">Marked</p>
        </div>
      </div>

      <div className="surface-subtle mt-4 grid grid-cols-3 rounded-xl p-1 text-[11px] font-medium">
        {[
          { id: 'all', label: `All (${questions.length})` },
          { id: 'unanswered', label: `Left (${unansweredCount})` },
          { id: 'marked', label: `Marked (${markedCount})` },
        ].map((tab) => {
          const active = paletteFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPaletteFilter(tab.id)}
              className="cursor-pointer rounded-lg py-1.5 transition"
              style={
                active
                  ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-card)' }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="surface-subtle mt-4 rounded-xl px-3 py-5 text-center text-xs text-[var(--text-secondary)]">
          {paletteFilter === 'marked' ? 'No questions marked for review.' : 'All questions have been answered.'}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-5 gap-2">
          {filteredQuestions.map(({ q, idx }) => {
            const isAnswered = answers[q._id] !== undefined;
            const isMarked = Boolean(markedIds[q._id]);
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className="relative h-9 cursor-pointer rounded-lg border font-mono-timer text-xs font-semibold transition"
                style={
                  isCurrent
                    ? {
                        backgroundColor: 'var(--accent)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }
                    : isAnswered
                    ? {
                        backgroundColor: 'var(--success-soft)',
                        borderColor: 'var(--success)',
                        color: 'var(--success)',
                      }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {idx + 1}
                {isMarked && (
                  <span
                    title="Marked for review"
                    className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-[var(--bg-surface)]"
                    style={{ backgroundColor: 'var(--warning)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {(unansweredCount > 0 || markedCount > 0) && (
        <div className="mt-4 flex flex-col gap-1.5 border-t border-[var(--border-hairline)] pt-3">
          {unansweredCount > 0 && (
            <button
              type="button"
              onClick={() => jumpToNextMatching((q) => answers[q._id] === undefined)}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              Jump to next unanswered
            </button>
          )}
          {markedCount > 0 && (
            <button
              type="button"
              onClick={() => jumpToNextMatching((q) => Boolean(markedIds[q._id]))}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition hover:bg-[var(--warning-soft)]"
              style={{ color: 'var(--warning)' }}
            >
              Jump to next marked for review
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
              {exam.topicLabel}
              {exam.subtopicLabel ? ` · ${exam.subtopicLabel}` : ''}
            </p>
            <h1 className="truncate font-serif-display text-base font-semibold text-[var(--text-primary)] sm:text-xl">
              {cleanTestTitle(exam.testTitle)}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {saveState !== 'idle' && (
              <span
                className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium sm:inline-flex"
                style={{
                  color:
                    saveState === 'error'
                      ? 'var(--danger)'
                      : saveState === 'saving'
                      ? 'var(--text-secondary)'
                      : 'var(--success)',
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      saveState === 'error'
                        ? 'var(--danger)'
                        : saveState === 'saving'
                        ? 'var(--warning)'
                        : 'var(--success)',
                  }}
                />
                {saveState === 'saving' ? 'Saving...' : saveState === 'error' ? 'Save issue' : 'Saved'}
              </span>
            )}
            <ThemeToggle compact />
            <Timer expiresAt={exam.expiresAt} onExpire={() => handleSubmit('timer_expired')} />
            <button
              disabled={submitting}
              onClick={() => setConfirmSubmit(true)}
              className="btn-primary !h-9 !px-3 !text-xs sm:!px-4"
            >
              Submit Test
            </button>
          </div>
        </div>

        <div className="h-0.5 w-full bg-[var(--bg-subtle)]">
          <div
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
            className="h-full transition-all duration-300 ease-out"
          />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:py-8">
        <div className="lg:hidden">
          <Expander
            title="Question Navigator"
            subtitle={`Answered ${answeredCount}/${questions.length} · Marked ${markedCount}`}
          >
            {navigatorContent}
          </Expander>
        </div>

        <div className="lg:col-span-8">
          {currentQuestion && (
            <div key={currentQuestion._id} className="surface-card animate-question rounded-2xl p-4 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    Question {currentIdx + 1} of {questions.length}
                  </span>
                  {isCurrentMarked && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}
                    >
                      Marked for review
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="surface-subtle inline-flex items-center rounded-lg p-0.5">
                    <button
                      type="button"
                      disabled={textScale === 0}
                      onClick={() => setTextScale((s) => Math.max(0, s - 1))}
                      title="Smaller text"
                      className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-35"
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      disabled={textScale === 2}
                      onClick={() => setTextScale((s) => Math.min(2, s + 1))}
                      title="Larger text"
                      className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:opacity-35"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMarkForReview(currentQuestion._id)}
                    title="Mark for review (M)"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
                    style={
                      isCurrentMarked
                        ? {
                            borderColor: 'var(--warning)',
                            backgroundColor: 'var(--warning-soft)',
                            color: 'var(--warning)',
                          }
                        : {
                            borderColor: 'var(--border-hairline)',
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    <svg
                      fill={isCurrentMarked ? 'currentColor' : 'none'}
                      viewBox="0 0 24 24"
                      strokeWidth={1.75}
                      stroke="currentColor"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5"
                      />
                    </svg>
                    <span>{isCurrentMarked ? 'Marked' : 'Mark for Review'}</span>
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <QuestionStem
                  text={currentQuestion.questionText}
                  textClassName={`font-serif-display font-medium leading-relaxed text-[var(--text-primary)] ${FONT_STEM_CLASSES[textScale]}`}
                />
              </div>

              <div className="mt-6 space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const selected = answers[currentQuestion._id] === idx;
                  const isEliminated = Boolean(eliminated[currentQuestion._id]?.[idx]);
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <div
                      key={idx}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        toggleEliminateOption(currentQuestion._id, idx);
                      }}
                      className={`group flex items-center justify-between gap-2 rounded-xl border transition ${
                        isEliminated && !selected ? 'opacity-45' : ''
                      }`}
                      style={
                        selected
                          ? {
                              borderColor: 'var(--accent)',
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--text-primary)',
                            }
                          : {
                              borderColor: 'var(--border-hairline)',
                              backgroundColor: 'var(--bg-canvas)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectOption(currentQuestion._id, idx)}
                        className="flex flex-1 cursor-pointer items-center gap-3.5 p-4 text-left"
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-timer text-xs font-semibold transition-colors"
                          style={
                            selected
                              ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                              : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
                          }
                        >
                          {letter}
                        </span>
                        <span
                          className={`leading-snug ${FONT_OPT_CLASSES[textScale]} ${
                            isEliminated && !selected ? 'line-through' : ''
                          }`}
                        >
                          {opt}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleEliminateOption(currentQuestion._id, idx)}
                        title={isEliminated ? 'Restore option' : 'Cross out option'}
                        aria-label={isEliminated ? 'Restore option' : 'Cross out option'}
                        className="mr-3 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xs text-[var(--text-muted)] opacity-60 transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] group-hover:opacity-100"
                      >
                        {isEliminated ? '↺' : '×'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => i - 1)}
                    className="btn-secondary !h-9 !px-4 !text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {hasCurrentAnswer && (
                    <button
                      type="button"
                      onClick={() => handleClearChoice(currentQuestion._id)}
                      className="cursor-pointer rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    >
                      Clear Choice
                    </button>
                  )}
                </div>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="btn-primary !h-9 !px-4 !text-xs"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirmSubmit(true)}
                    className="btn-primary !h-9 !px-4 !text-xs"
                  >
                    Finish & Submit
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="mt-3 text-center text-[11px] text-[var(--text-muted)]">
            Shortcuts: 1–4 to pick an option · M to mark for review · Right-click or × to cross out · ←/→ to move
          </p>
        </div>

        <aside className="surface-card hidden h-fit rounded-2xl p-5 lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Question Navigator</h3>
            <span className="font-mono-timer text-xs text-[var(--text-secondary)]">{progressPct}% done</span>
          </div>
          {navigatorContent}
        </aside>
      </main>

      <ConfirmDialog
        open={confirmSubmit}
        title="Submit your test?"
        message={`Answered: ${answeredCount} · Unanswered: ${unansweredCount} · Marked for review: ${markedCount}. Once submitted, you cannot change your answers.`}
        confirmLabel="Submit Test"
        cancelLabel={markedCount > 0 ? 'Review Marked' : 'Cancel'}
        tone="warning"
        busy={submitting}
        onConfirm={() => handleSubmit('manual')}
        onCancel={() => !submitting && setConfirmSubmit(false)}
      />
    </div>
  );
}
