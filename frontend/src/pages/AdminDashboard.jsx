import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../api/client.js';

// Admin portal for managing Topics/Tests, Groq Question Cache, and Student Analytics.
export default function AdminDashboard() {
  const [tab, setTab] = useState('content');
  const [topics, setTopics] = useState([]);
  const [tests, setTests] = useState([]);
  const [students, setStudents] = useState([]);
  const [cacheData, setCacheData] = useState({ questions: [], summary: [] });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [topicForm, setTopicForm] = useState({ name: '', section: 'general', description: '' });
  const [testForm, setTestForm] = useState({
    title: '',
    section: 'general',
    topicLabel: '',
    difficulty: 'medium',
    durationMinutes: 15,
    questionCount: 5,
    warmCache: true,
  });
  const [warmForm, setWarmForm] = useState({
    section: 'general',
    topicLabel: '',
    difficulty: 'medium',
    count: 5,
  });

  const navigate = useNavigate();

  async function loadAll() {
    try {
      const [topicsRes, testsRes, studentsRes, cacheRes] = await Promise.all([
        api('/topics'),
        api('/tests'),
        api('/admin/students'),
        api('/admin/cache'),
      ]);
      setTopics(topicsRes.topics);
      setTests(testsRes.tests);
      setStudents(studentsRes.students);
      setCacheData(cacheRes);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateTopic(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api('/topics', { method: 'POST', body: topicForm });
      setTopicForm({ name: '', section: 'general', description: '' });
      setMessage('Topic created successfully');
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
      setTestForm({ ...testForm, title: '', topicLabel: '' });
      setMessage('Test published & ready');
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleWarmCache(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const res = await api('/admin/cache/warm', { method: 'POST', body: warmForm });
      setMessage(`Added ${res.addedCount} Groq-generated questions to cache`);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(id) {
    await api(`/tests/${id}/publish`, { method: 'PATCH' });
    loadAll();
  }

  async function handleDeleteTest(id) {
    await api(`/tests/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleClearCacheGroup(topicKey) {
    await api(`/admin/cache?topicKey=${encodeURIComponent(topicKey)}`, { method: 'DELETE' });
    loadAll();
  }

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Admin Control Center</h1>
            <p className="text-xs text-slate-400">
              Manage General & Course-Specific tests, Groq question cache, and student analytics.
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900 p-1">
            {[
              { id: 'content', label: 'Topics & Tests' },
              { id: 'cache', label: 'LLM Question Cache' },
              { id: 'students', label: `Students (${students.length})` },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  tab === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        {tab === 'content' && (
          <div className="mt-6 space-y-8">
            <div className="grid gap-6 lg:grid-cols-2">
              <form onSubmit={handleCreateTopic} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-base font-bold text-white">Add Topic / Course</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={topicForm.name}
                    onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })}
                    placeholder="Topic or Course Name"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                  <select
                    value={topicForm.section}
                    onChange={(e) => setTopicForm({ ...topicForm, section: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="general">Section 1 · General Aptitude</option>
                    <option value="course">Section 2 · Course-Specific</option>
                  </select>
                </div>
                <input
                  value={topicForm.description}
                  onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
                  placeholder="Short description (optional)"
                  className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                />
                <button className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer">
                  Save Topic
                </button>
              </form>

              <form onSubmit={handleCreateTest} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-base font-bold text-white">Create Timed Exam</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={testForm.title}
                    onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                    placeholder="Test Title"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                  <select
                    value={testForm.section}
                    onChange={(e) => setTestForm({ ...testForm, section: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="general">General Aptitude</option>
                    <option value="course">Course-Specific</option>
                  </select>
                  <input
                    required
                    list="admin-topic-options"
                    value={testForm.topicLabel}
                    onChange={(e) => setTestForm({ ...testForm, topicLabel: e.target.value })}
                    placeholder="Topic / Course Name"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                  <datalist id="admin-topic-options">
                    {topics.map((t) => (
                      <option key={t._id} value={t.name} />
                    ))}
                  </datalist>
                  <select
                    value={testForm.difficulty}
                    onChange={(e) => setTestForm({ ...testForm, difficulty: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={testForm.questionCount}
                    onChange={(e) => setTestForm({ ...testForm, questionCount: Number(e.target.value) })}
                    placeholder="Questions"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={testForm.durationMinutes}
                    onChange={(e) => setTestForm({ ...testForm, durationMinutes: Number(e.target.value) })}
                    placeholder="Minutes"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <label className="mt-3 flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={testForm.warmCache}
                    onChange={(e) => setTestForm({ ...testForm, warmCache: e.target.checked })}
                  />
                  Pre-generate & cache Groq questions immediately
                </label>
                <button
                  disabled={busy}
                  className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Creating...' : 'Create & Publish Test'}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Test</th>
                    <th className="px-4 py-3">Section · Topic</th>
                    <th className="px-4 py-3">Config</th>
                    <th className="px-4 py-3">Enrolled</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {tests.map((t) => (
                    <tr key={t._id}>
                      <td className="px-4 py-3 font-semibold text-white">{t.title}</td>
                      <td className="px-4 py-3 text-xs text-slate-300">
                        {t.section === 'general' ? 'General' : 'Course'} · {t.topicLabel}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {t.questionCount} Q · {t.durationMinutes}m · {t.difficulty}
                      </td>
                      <td className="px-4 py-3 text-slate-200">{t.enrolledCount}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            t.isPublished ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {t.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-3">
                        <button
                          onClick={() => handleTogglePublish(t._id)}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          {t.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          onClick={() => handleDeleteTest(t._id)}
                          className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'cache' && (
          <div className="mt-6 space-y-6">
            <form onSubmit={handleWarmCache} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-base font-bold text-white">Pre-Warm Groq Question Cache</h2>
              <p className="mt-1 text-xs text-slate-400">
                Uses openai/gpt-oss-120b within 8,000 TPS & max 1 retry policy.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-4">
                <select
                  value={warmForm.section}
                  onChange={(e) => setWarmForm({ ...warmForm, section: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                >
                  <option value="general">General Aptitude</option>
                  <option value="course">Course-Specific</option>
                </select>
                <input
                  required
                  value={warmForm.topicLabel}
                  onChange={(e) => setWarmForm({ ...warmForm, topicLabel: e.target.value })}
                  placeholder="Topic or Course Name"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={warmForm.count}
                  onChange={(e) => setWarmForm({ ...warmForm, count: Number(e.target.value) })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
                />
                <button
                  disabled={busy}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
                >
                  {busy ? 'Generating...' : 'Generate & Cache'}
                </button>
              </div>
            </form>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cacheData.summary.map((group, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-indigo-400">
                      {group._id.section} · {group._id.difficulty}
                    </p>
                    <p className="mt-1 font-bold text-white">{group._id.topicLabel}</p>
                    <p className="text-xs text-slate-400">{group.count} cached questions</p>
                  </div>
                  <button
                    onClick={() => handleClearCacheGroup(group._id.topicKey)}
                    className="rounded-lg border border-rose-500/30 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'students' && (
          <div className="mt-6 space-y-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students by name or email..."
              className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />

            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Enrolled</th>
                    <th className="px-4 py-3">Completed</th>
                    <th className="px-4 py-3">Average Score</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredStudents.map((student) => (
                    <tr key={student._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">{student.name}</p>
                        <p className="text-xs text-slate-400">{student.email}</p>
                      </td>
                      <td className="px-4 py-3">{student.enrolledCount}</td>
                      <td className="px-4 py-3">{student.completedCount}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-300">
                        {student.avgPercentage !== null ? `${student.avgPercentage}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          Inspect History
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedStudent.name}</h3>
                  <p className="text-xs text-slate-400">{selectedStudent.email}</p>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {selectedStudent.attempts.length === 0 ? (
                  <p className="text-sm text-slate-400">No test enrollments yet.</p>
                ) : (
                  selectedStudent.attempts.map((a) => (
                    <div
                      key={a._id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{a.test?.title || 'Test'}</p>
                        <p className="text-xs text-slate-400">
                          {a.test?.topicLabel} · Status: {a.status}
                        </p>
                      </div>
                      <div className="text-right">
                        {a.status === 'submitted' ? (
                          <>
                            <p className="text-sm font-bold text-emerald-300">
                              {a.score}/{a.totalQuestions} ({a.percentage}%)
                            </p>
                            <button
                              onClick={() => navigate(`/performance/${a._id}`)}
                              className="mt-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                            >
                              Full Report
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-amber-300">{a.status}</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

