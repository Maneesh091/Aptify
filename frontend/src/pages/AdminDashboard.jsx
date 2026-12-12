import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CalmLoader,
  DifficultyBadge,
  Expander,
  MobileFadeStack,
  SelectField,
  SubjectSubtopicPicker,
  cleanTestTitle,
} from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

// Dedicated Admin page for creating topics, publishing tests, and managing existing tests.
export default function AdminDashboard() {
  const { topics, tests, loading, error, setError, message, setMessage, loadAll, requestConfirm } = useOutletContext();
  const [busy, setBusy] = useState(false);

  const [topicForm, setTopicForm] = useState({ name: '', subtopics: '', description: '' });
  const [testForm, setTestForm] = useState({
    title: '',
    topicLabel: '',
    subtopicLabel: '',
    difficulty: 'medium',
    durationMinutes: 15,
    questionCount: 5,
    warmCache: true,
  });

  async function handleCreateTopic(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api('/topics', { method: 'POST', body: topicForm });
      setTopicForm({ name: '', subtopics: '', description: '' });
      setMessage('Topic saved successfully.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateTest(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      await api('/tests', { method: 'POST', body: testForm });
      setTestForm({ ...testForm, title: '', topicLabel: '', subtopicLabel: '' });
      setMessage('Test created and published.');
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(test) {
    setError('');
    setMessage('');
    await api(`/tests/${test._id}/publish`, { method: 'PATCH' });
    setMessage(test.isPublished ? `"${test.title}" moved to drafts.` : `"${test.title}" is now published.`);
    loadAll();
  }

  function handleDeleteTest(test) {
    requestConfirm({
      title: `Delete "${test.title}"?`,
      message: 'This will permanently remove the test and all student attempt records associated with it.',
      confirmLabel: 'Delete Test',
      tone: 'danger',
      onConfirm: async () => {
        await api(`/tests/${test._id}`, { method: 'DELETE' });
        setMessage(`Deleted "${test.title}".`);
        await loadAll();
      },
    });
  }

  function handleDeleteTopic(topic) {
    requestConfirm({
      title: `Remove topic "${topic.name}"?`,
      message: 'Students will no longer see this topic in quick filters. Existing tests will remain untouched.',
      confirmLabel: 'Remove Topic',
      tone: 'danger',
      onConfirm: async () => {
        await api(`/topics/${topic._id}`, { method: 'DELETE' });
        setMessage(`Removed topic "${topic.name}".`);
        await loadAll();
      },
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <CalmLoader label="Loading tests and topics" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Management</p>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[var(--text-primary)]">Topics & Tests</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Organize subjects and publish timed assessments for students.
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

      <div className="space-y-4">
        <Expander
          title="Create a New Test"
          subtitle="Set the core subject, subtopic, difficulty, question count, and time limit."
        >
          <form onSubmit={handleCreateTest} className="space-y-4">
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12">
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Test Title</label>
                <input
                  required
                  value={testForm.title}
                  onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                  placeholder="e.g. Midterm Quantitative Practice"
                  className="input-classic"
                />
              </div>

              <SubjectSubtopicPicker
                topics={topics}
                topicLabel={testForm.topicLabel}
                subtopicLabel={testForm.subtopicLabel}
                onChangeTopic={(val) => setTestForm((prev) => ({ ...prev, topicLabel: val }))}
                onChangeSubtopic={(val) => setTestForm((prev) => ({ ...prev, subtopicLabel: val }))}
                strict={false}
                subjectSpanClass="col-span-12 sm:col-span-6"
                subtopicSpanClass="col-span-12 sm:col-span-6"
              />

              <div className="col-span-12 sm:col-span-4">
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Difficulty</label>
                <SelectField
                  value={testForm.difficulty}
                  onChange={(val) => setTestForm({ ...testForm, difficulty: val })}
                  options={DIFFICULTY_OPTIONS}
                />
              </div>

              <div className="col-span-6 sm:col-span-4">
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Questions</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={testForm.questionCount}
                  onChange={(e) => setTestForm({ ...testForm, questionCount: Number(e.target.value) })}
                  className="input-classic"
                />
              </div>

              <div className="col-span-6 sm:col-span-4">
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Time Limit (minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={testForm.durationMinutes}
                  onChange={(e) => setTestForm({ ...testForm, durationMinutes: Number(e.target.value) })}
                  className="input-classic"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={testForm.warmCache}
                  onChange={(e) => setTestForm({ ...testForm, warmCache: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Prepare questions immediately so the test starts without delay
              </label>
              <button disabled={busy} className="btn-primary w-full sm:w-auto">
                {busy ? 'Creating...' : 'Create & Publish Test'}
              </button>
            </div>
          </form>
        </Expander>

        <Expander
          title="Manage Topics & Courses"
          subtitle={`${topics.length} active subjects available in the catalog.`}
        >
          <form onSubmit={handleCreateTopic} className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Core Subject Name</label>
              <input
                required
                value={topicForm.name}
                onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })}
                placeholder="e.g. Artificial Intelligence"
                className="input-classic"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Subtopics (comma separated)</label>
              <input
                value={topicForm.subtopics}
                onChange={(e) => setTopicForm({ ...topicForm, subtopics: e.target.value })}
                placeholder="e.g. Search, Planning, Agents"
                className="input-classic"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Description</label>
              <input
                value={topicForm.description}
                onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                placeholder="Optional note"
                className="input-classic"
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <button type="submit" className="btn-primary w-full">
                Add Topic
              </button>
            </div>
          </form>

          {topics.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-hairline)] pt-4">
              {topics.map((t) => (
                <span
                  key={t._id}
                  className="surface-subtle inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-[var(--text-primary)]"
                >
                  <span>{t.name}</span>
                  {!t.isCatalog && (
                    <button
                      type="button"
                      onClick={() => handleDeleteTopic(t)}
                      title={`Remove ${t.name}`}
                      className="cursor-pointer text-[var(--text-muted)] transition hover:text-[var(--danger)]"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}
        </Expander>
      </div>

      {/* Mobile sticky fade-stack test cards */}
      {tests.length === 0 ? (
        <div className="surface-card rounded-2xl p-6 text-center text-sm text-[var(--text-secondary)] md:hidden">
          No tests created yet. Open "Create a New Test" above to add your first one.
        </div>
      ) : (
        <MobileFadeStack
          items={tests}
          keyExtractor={(t) => t._id}
          renderItem={(t, idx) => (
            <div style={{ '--i': idx }} className="surface-card animate-enter space-y-3 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif-display text-base font-semibold text-[var(--text-primary)]">
                    {cleanTestTitle(t.title)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {t.topicLabel}
                    {t.subtopicLabel ? ` · ${t.subtopicLabel}` : ''}
                  </p>
                </div>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: t.isPublished ? 'var(--success-soft)' : 'var(--bg-subtle)',
                    color: t.isPublished ? 'var(--success)' : 'var(--text-secondary)',
                  }}
                >
                  {t.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 font-mono-timer text-[var(--text-secondary)]">
                  <DifficultyBadge difficulty={t.difficulty} />
                  <span>
                    {t.questionCount}Q · {t.durationMinutes}m · {t.enrolledCount} enrolled
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(t)}
                    className="cursor-pointer font-semibold transition hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    {t.isPublished ? 'Move to Draft' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTest(t)}
                    className="cursor-pointer font-semibold transition hover:underline"
                    style={{ color: 'var(--danger)' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        />
      )}

      {/* Desktop tests table */}
      <div className="surface-card animate-enter hidden overflow-x-auto rounded-2xl md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)]">
            <tr>
              <th className="px-5 py-3.5">Test</th>
              <th className="px-5 py-3.5">Subject</th>
              <th className="px-5 py-3.5">Format</th>
              <th className="px-5 py-3.5">Enrolled</th>
              <th className="px-5 py-3.5">Visibility</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {tests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-sm text-[var(--text-secondary)]">
                  No tests created yet. Open "Create a New Test" above to add your first one.
                </td>
              </tr>
            ) : (
              tests.map((t) => (
                <tr key={t._id} className="transition-colors hover:bg-[var(--bg-subtle)]/40">
                  <td className="px-5 py-3.5 font-medium text-[var(--text-primary)]">{cleanTestTitle(t.title)}</td>
                  <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                    {t.topicLabel}
                    {t.subtopicLabel ? ` · ${t.subtopicLabel}` : ''}
                  </td>
                  <td className="px-5 py-3.5 font-mono-timer text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-2">
                      <span>{t.questionCount}Q · {t.durationMinutes}m</span>
                      <DifficultyBadge difficulty={t.difficulty} />
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono-timer text-xs text-[var(--text-primary)]">
                    {t.enrolledCount}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        backgroundColor: t.isPublished ? 'var(--success-soft)' : 'var(--bg-subtle)',
                        color: t.isPublished ? 'var(--success)' : 'var(--text-secondary)',
                      }}
                    >
                      {t.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="space-x-3 px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(t)}
                      className="cursor-pointer text-xs font-semibold transition hover:underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      {t.isPublished ? 'Move to Draft' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTest(t)}
                      className="cursor-pointer text-xs font-semibold transition hover:underline"
                      style={{ color: 'var(--danger)' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
