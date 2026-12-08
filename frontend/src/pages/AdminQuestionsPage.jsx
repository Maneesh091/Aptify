import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalmLoader, Expander } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

// Dedicated Admin Question Library page with plain English and confirmation on clearing.
export default function AdminQuestionsPage() {
  const { cacheData, loading, error, setError, message, setMessage, loadAll, requestConfirm } = useOutletContext();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    section: 'general',
    topicLabel: '',
    difficulty: 'medium',
    count: 5,
  });

  async function handlePrepareQuestions(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api('/admin/cache/warm', { method: 'POST', body: form });
      setMessage(`Added ${res.addedCount} new practice questions to your library.`);
      setForm({ ...form, topicLabel: '' });
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleClearGroup(group) {
    requestConfirm({
      title: `Clear saved "${group._id.topicLabel}" questions?`,
      message: `This removes all ${group.count} saved questions for ${group._id.topicLabel} from the library. New questions will be generated next time a student starts a test.`,
      confirmLabel: 'Clear Questions',
      tone: 'danger',
      onConfirm: async () => {
        await api(`/admin/cache?topicKey=${encodeURIComponent(group._id.topicKey)}`, { method: 'DELETE' });
        setMessage(`Cleared saved questions for "${group._id.topicLabel}".`);
        await loadAll();
      },
    });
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
          Prepare practice questions in advance so student tests load right away with fresh variety.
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
        subtitle="Add fresh, non-repeating questions for any subject and difficulty level."
        defaultOpen
      >
        <form onSubmit={handlePrepareQuestions} className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Section</label>
            <select
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              className="input-classic"
            >
              <option value="general">General Aptitude</option>
              <option value="course">Course-Specific</option>
            </select>
          </div>
          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Topic or Course</label>
            <input
              required
              value={form.topicLabel}
              onChange={(e) => setForm({ ...form, topicLabel: e.target.value })}
              placeholder="e.g. Operating Systems"
              className="input-classic"
            />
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
          <div className="sm:col-span-1">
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
          <div className="flex items-end sm:col-span-2">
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cacheData.summary.map((group, idx) => (
            <div
              key={`${group._id.section}-${group._id.topicKey}-${group._id.difficulty}`}
              style={{ '--i': idx }}
              className="surface-card surface-interactive animate-enter flex items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div>
                <p className="text-[11px] font-medium capitalize text-[var(--text-secondary)]">
                  {group._id.section === 'general' ? 'General Aptitude' : 'Course'} · {group._id.difficulty}
                </p>
                <p className="mt-1 font-serif-display text-base font-semibold text-[var(--text-primary)]">
                  {group._id.topicLabel}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{group.count} saved questions</p>
              </div>
              <button
                type="button"
                onClick={() => handleClearGroup(group)}
                className="cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--danger)',
                  backgroundColor: 'var(--danger-soft)',
                }}
              >
                Clear
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
