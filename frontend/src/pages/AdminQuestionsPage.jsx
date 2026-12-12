import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalmLoader,
  DifficultyBadge,
  Expander,
  MobileFadeStack,
  QuestionStem,
  SelectField,
  SubjectSubtopicPicker,
} from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

// Dedicated Admin Question Library page with slide-over drawer, mobile fade-stack, and per-question delete.
export default function AdminQuestionsPage() {
  const { topics, cacheData, loading, error, setError, message, setMessage, loadAll, requestConfirm } = useOutletContext();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    topicLabel: '',
    subtopicLabel: '',
    difficulty: 'medium',
    count: 5,
  });

  const [drawerGroup, setDrawerGroup] = useState(null);
  const [drawerQuestions, setDrawerQuestions] = useState([]);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);

  useEffect(() => {
    if (!drawerGroup) return undefined;
    const onEsc = (e) => {
      if (e.key === 'Escape') setDrawerGroup(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [drawerGroup]);

  async function openSubjectDrawer(group) {
    setDrawerGroup(group);
    setDrawerQuestions([]);
    setExpandedQuestionId(null);
    setDrawerLoading(true);
    try {
      const params = new URLSearchParams({
        topicKey: group._id.topicKey || '',
        subtopicKey: group._id.subtopicKey || '',
        difficulty: group._id.difficulty || 'medium',
      });
      const res = await api(`/admin/cache?${params.toString()}`);
      setDrawerQuestions(res.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDrawerLoading(false);
    }
  }

  async function handlePrepareQuestions(e) {
    e.preventDefault();
    if (!form.topicLabel.trim()) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api('/admin/cache/warm', { method: 'POST', body: form });
      setMessage(`Added ${res.addedCount} new practice questions to your library.`);
      setForm({ ...form, topicLabel: '', subtopicLabel: '' });
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleClearGroup(group) {
    const label = group._id.subtopicLabel
      ? `${group._id.topicLabel} — ${group._id.subtopicLabel}`
      : group._id.topicLabel;
    requestConfirm({
      title: `Clear saved "${label}" questions?`,
      message: `This removes all ${group.count} saved questions for ${label} from the library. New questions will be generated next time a student starts a test.`,
      confirmLabel: 'Clear Questions',
      tone: 'danger',
      onConfirm: async () => {
        const subQuery = group._id.subtopicKey
          ? `&subtopicKey=${encodeURIComponent(group._id.subtopicKey)}`
          : '';
        await api(`/admin/cache?topicKey=${encodeURIComponent(group._id.topicKey)}${subQuery}`, { method: 'DELETE' });
        if (
          drawerGroup &&
          drawerGroup._id.topicKey === group._id.topicKey &&
          drawerGroup._id.subtopicKey === group._id.subtopicKey
        ) {
          setDrawerGroup(null);
        }
        setMessage(`Cleared saved questions for "${label}".`);
        await loadAll();
      },
    });
  }

  function handleRemoveQuestion(question) {
    requestConfirm({
      title: 'Remove this question?',
      message: 'This question will be removed from the saved library for this subject.',
      confirmLabel: 'Remove',
      tone: 'danger',
      onConfirm: async () => {
        await api(`/admin/cache?id=${encodeURIComponent(question._id)}`, { method: 'DELETE' });
        setDrawerQuestions((prev) => prev.filter((item) => item._id !== question._id));
        setMessage('Removed question from library.');
        await loadAll();
      },
    });
  }

  function renderSummaryCard(group, idx) {
    return (
      <div
        key={`${group._id.topicKey}-${group._id.subtopicKey || 'any'}-${group._id.difficulty}`}
        style={{ '--i': idx }}
        onClick={() => openSubjectDrawer(group)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSubjectDrawer(group);
          }
        }}
        className="surface-card surface-interactive animate-enter flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              aria-hidden="true"
            >
              <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-3.5 w-3.5">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"
                />
              </svg>
            </span>
            <DifficultyBadge difficulty={group._id.difficulty} />
          </div>
          <p className="mt-2 truncate font-serif-display text-base font-semibold text-[var(--text-primary)]">
            {group._id.topicLabel}
          </p>
          {group._id.subtopicLabel && (
            <p className="truncate text-xs font-medium text-[var(--text-secondary)]">{group._id.subtopicLabel}</p>
          )}
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">{group.count} files · Click to open folder</p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClearGroup(group);
          }}
          className="shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--danger)',
            backgroundColor: 'var(--danger-soft)',
          }}
        >
          Clear
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading question library" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Content</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">
          Question Library
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Tap any subject card to inspect its saved questions, or prepare fresh ones in advance.
        </p>
      </div>

      {message && (
        <div
          className="animate-question rounded-xl border px-4 py-2.5 text-xs font-medium"
          style={{ borderColor: 'var(--success)', backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
        >
          {message}
        </div>
      )}
      {error && (
        <div
          className="animate-question rounded-xl border px-4 py-2.5 text-xs font-medium"
          style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
        >
          {error}
        </div>
      )}

      <Expander
        title="Prepare New Questions"
        subtitle="Add fresh, non-repeating questions for any Core Subject, Subtopic, and difficulty."
        defaultOpen
      >
        <form onSubmit={handlePrepareQuestions} className="grid grid-cols-12 gap-3">
          <SubjectSubtopicPicker
            topics={topics}
            topicLabel={form.topicLabel}
            subtopicLabel={form.subtopicLabel}
            onChangeTopic={(val) => setForm((prev) => ({ ...prev, topicLabel: val }))}
            onChangeSubtopic={(val) => setForm((prev) => ({ ...prev, subtopicLabel: val }))}
            strict={false}
            subjectSpanClass="col-span-12 sm:col-span-6"
            subtopicSpanClass="col-span-12 sm:col-span-6"
          />
          <div className="col-span-7 sm:col-span-5">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Difficulty</label>
            <SelectField
              value={form.difficulty}
              onChange={(val) => setForm({ ...form, difficulty: val })}
              options={DIFFICULTY_OPTIONS}
            />
          </div>
          <div className="col-span-5 sm:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Count</label>
            <input
              type="number"
              min={1}
              max={16}
              value={form.count}
              onChange={(e) => setForm({ ...form, count: Number(e.target.value) })}
              className="input-classic"
            />
          </div>
          <div className="col-span-12 flex items-end sm:col-span-3">
            <button disabled={busy} className="btn-primary w-full">
              {busy ? 'Adding...' : 'Add Questions'}
            </button>
          </div>
        </form>
      </Expander>

      {cacheData.summary.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          Your question library is empty right now. Use "Prepare New Questions" above to add some.
        </div>
      ) : (
        <>
          <MobileFadeStack
            items={cacheData.summary}
            keyExtractor={(group) => `${group._id.topicKey}-${group._id.subtopicKey || 'any'}-${group._id.difficulty}`}
            renderItem={(group, idx) => renderSummaryCard(group, idx)}
          />
          <div className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-3">
            {cacheData.summary.map((group, idx) => renderSummaryCard(group, idx))}
          </div>
        </>
      )}

      {/* Centered translucent folder window popup over translucent blurred viewport */}
      {drawerGroup && (
        <div
          onClick={() => setDrawerGroup(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="animate-modal flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/92 backdrop-blur-xl sm:max-h-[74vh]"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 px-5 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-4 w-4">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.05a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h3.879a1.5 1.5 0 0 1 1.06.44l2.122 2.12a1.5 1.5 0 0 0 1.06.44H18A2.25 2.25 0 0 1 20.25 9v.776"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-serif-display text-lg font-semibold text-[var(--text-primary)]">
                    {drawerGroup._id.topicLabel}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <DifficultyBadge difficulty={drawerGroup._id.difficulty} />
                    {drawerGroup._id.subtopicLabel && (
                      <span className="truncate text-xs text-[var(--text-secondary)]">
                        {drawerGroup._id.subtopicLabel}
                      </span>
                    )}
                    <span className="font-mono-timer text-[11px] text-[var(--text-muted)]">
                      {drawerLoading ? 'Loading...' : `${drawerQuestions.length} items`}
                    </span>
                  </div>
                </div>
              </div>

              <button type="button" onClick={() => setDrawerGroup(null)} className="btn-secondary !h-8 !px-3 !text-xs">
                Close
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {drawerLoading ? (
                <div className="flex h-40 items-center justify-center">
                  <CalmLoader label="Opening folder" />
                </div>
              ) : drawerQuestions.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                  No questions inside this folder.
                </p>
              ) : (
                drawerQuestions.map((q, idx) => {
                  const isOpen = expandedQuestionId === q._id;
                  const answerLetter = String.fromCharCode(65 + q.correctOptionIndex);
                  const answerText = q.options?.[q.correctOptionIndex] || '';
                  return (
                    <div
                      key={q._id}
                      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/75 p-3.5 transition-colors hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-mono-timer mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-[11px] font-semibold text-[var(--text-secondary)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        <div className="min-w-0 flex-1 space-y-2">
                          <QuestionStem
                            text={q.questionText}
                            textClassName="text-xs font-medium leading-relaxed text-[var(--text-primary)] sm:text-[13px]"
                            compact
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <span
                              className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                              style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                            >
                              <span className="font-mono-timer font-semibold">{answerLetter}.</span>
                              <span className="truncate">{answerText}</span>
                            </span>

                            <div className="flex shrink-0 items-center gap-3 text-[11px] font-semibold">
                              <button
                                type="button"
                                onClick={() => setExpandedQuestionId(isOpen ? null : q._id)}
                                className="cursor-pointer text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                              >
                                {isOpen ? 'Hide choices' : 'View choices'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveQuestion(q)}
                                className="cursor-pointer transition hover:underline"
                                style={{ color: 'var(--danger)' }}
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <div className="expander-grid" data-open={isOpen}>
                            <div className="overflow-hidden">
                              <div className="mt-2 space-y-1.5 border-t border-[var(--border-hairline)] pt-2.5">
                                {q.options.map((opt, optIdx) => {
                                  const isRight = optIdx === q.correctOptionIndex;
                                  return (
                                    <div
                                      key={optIdx}
                                      className="rounded-xl border px-2.5 py-1.5 text-[11px]"
                                      style={
                                        isRight
                                          ? {
                                              borderColor: 'var(--success)',
                                              backgroundColor: 'var(--success-soft)',
                                              color: 'var(--success)',
                                              fontWeight: 600,
                                            }
                                          : {
                                              borderColor: 'var(--border-hairline)',
                                              backgroundColor: 'var(--bg-surface)',
                                              color: 'var(--text-secondary)',
                                            }
                                      }
                                    >
                                      <span className="mr-1.5 font-mono-timer font-semibold">
                                        {String.fromCharCode(65 + optIdx)}.
                                      </span>
                                      {opt}
                                    </div>
                                  );
                                })}
                                {q.explanation && (
                                  <p className="pt-1 text-[11px] text-[var(--text-secondary)]">
                                    <span className="font-semibold text-[var(--text-primary)]">Note: </span>
                                    {q.explanation}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
