import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../api/client.js';

// Student dashboard with Section 1 (General Aptitude) and Section 2 (Course-Specific).
export default function StudentDashboard() {
  const [section, setSection] = useState('general');
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const [courseForm, setCourseForm] = useState({
    topicLabel: '',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 10,
  });

  const navigate = useNavigate();

  async function loadDashboard() {
    setLoading(true);
    try {
      const [topicsRes, testsRes, attemptsRes] = await Promise.all([
        api('/topics'),
        api('/tests'),
        api('/attempts/my'),
      ]);
      setTopics(topicsRes.topics);
      setTests(testsRes.tests);
      setAttempts(attemptsRes.attempts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const sectionTopics = topics.filter((t) => t.section === section);
  const filteredTests = tests.filter((t) => {
    if (t.section !== section) return false;
    if (selectedTopic !== 'all' && t.topicKey !== selectedTopic) return false;
    return true;
  });

  const submittedAttempts = attempts.filter((a) => a.status === 'submitted');
  const avgScore =
    submittedAttempts.length > 0
      ? Math.round(submittedAttempts.reduce((sum, a) => sum + a.percentage, 0) / submittedAttempts.length)
      : 0;

  async function handleEnrollAndStart(test) {
    setError('');
    setBusyId(test._id);
    try {
      let attemptId = test.myAttempt?._id;
      if (!attemptId) {
        const res = await api(`/attempts/enroll/${test._id}`, { method: 'POST' });
        attemptId = res.attempt._id;
      }
      if (test.myAttempt?.status === 'submitted') {
        navigate(`/performance/${attemptId}`);
      } else {
        navigate(`/test/${attemptId}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function handleLaunchCustomExam(e) {
    e.preventDefault();
    if (!courseForm.topicLabel.trim()) return;
    setError('');
    setBusyId('custom-launch');
    try {
      const res = await api('/tests/course-exam', {
        method: 'POST',
        body: { section, ...courseForm },
      });
      navigate(`/test/${res.attempt._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Enrolled Tests</p>
            <p className="mt-2 text-3xl font-extrabold text-white">{attempts.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed Exams</p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-400">{submittedAttempts.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Average Score</p>
            <p className="mt-2 text-3xl font-extrabold text-indigo-400">{avgScore}%</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-slate-800 bg-slate-900 p-1.5">
            {[
              { id: 'general', title: 'Section 1 · General Aptitude' },
              { id: 'course', title: 'Section 2 · Course-Specific' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setSection(tab.id);
                  setSelectedTopic('all');
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                  section === tab.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Quick AI Exam Launcher for Section 1 (General) or Section 2 (Custom/Listed Course) */}
        <section className="mt-6 rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-slate-900 p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-white">
                {section === 'general'
                  ? 'Launch Instant General Aptitude Exam'
                  : 'Choose or Enter Your Course for a Custom Exam'}
              </h2>
              <p className="text-xs text-slate-400">
                Questions are served from MongoDB cache or generated live by Groq AI.
              </p>
            </div>
          </div>

          <form onSubmit={handleLaunchCustomExam} className="mt-4 grid gap-3 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                list="section-topic-suggestions"
                value={courseForm.topicLabel}
                onChange={(e) => setCourseForm({ ...courseForm, topicLabel: e.target.value })}
                placeholder={
                  section === 'general'
                    ? 'e.g. Quantitative Analysis, Verbal Aptitude...'
                    : 'e.g. Operating Systems, Python, DBMS...'
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              />
              <datalist id="section-topic-suggestions">
                {sectionTopics.map((t) => (
                  <option key={t._id} value={t.name} />
                ))}
              </datalist>
            </div>

            <select
              value={courseForm.difficulty}
              onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={`${courseForm.questionCount}-${courseForm.durationMinutes}`}
              onChange={(e) => {
                const [q, d] = e.target.value.split('-').map(Number);
                setCourseForm({ ...courseForm, questionCount: q, durationMinutes: d });
              }}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="5-10">5 Questions · 10 min</option>
              <option value="8-15">8 Questions · 15 min</option>
              <option value="10-20">10 Questions · 20 min</option>
            </select>

            <button
              type="submit"
              disabled={busyId === 'custom-launch'}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
            >
              {busyId === 'custom-launch' ? 'Preparing...' : 'Start AI Exam'}
            </button>
          </form>
        </section>

        {/* Topic / Course Filter Chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTopic('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              selectedTopic === 'all'
                ? 'bg-white text-slate-950'
                : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
            }`}
          >
            All {section === 'general' ? 'Aptitude Topics' : 'Courses'}
          </button>
          {sectionTopics.map((topic) => (
            <button
              key={topic._id}
              onClick={() => {
                setSelectedTopic(topic.slug);
                setCourseForm((prev) => ({ ...prev, topicLabel: topic.name }));
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedTopic === topic.slug
                  ? 'bg-indigo-500 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
              }`}
            >
              {topic.name}
            </button>
          ))}
        </div>

        {/* Published Tests Grid */}
        <section className="mt-6">
          <h3 className="text-base font-bold text-white">Available Tests</h3>
          {loading ? (
            <p className="mt-4 text-sm text-slate-400">Loading tests...</p>
          ) : filteredTests.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
              No published tests match this filter yet — use the AI Exam Launcher above to start one immediately.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTests.map((test) => {
                const status = test.myAttempt?.status;
                const ctaLabel =
                  status === 'submitted'
                    ? 'View Performance'
                    : status === 'in_progress'
                    ? 'Resume Test'
                    : status === 'enrolled'
                    ? 'Start Test'
                    : 'Enroll & Start';

                return (
                  <div
                    key={test._id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-slate-700"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                          {test.topicLabel}
                        </span>
                        <span className="text-[11px] font-medium uppercase text-slate-400">
                          {test.difficulty}
                        </span>
                      </div>
                      <h4 className="mt-3 text-base font-bold text-white">{test.title}</h4>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                        {test.description || `Timed ${test.topicLabel} assessment`}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-300">
                        <span>{test.questionCount} Questions</span>
                        <span>•</span>
                        <span>{test.durationMinutes} Mins</span>
                        <span>•</span>
                        <span>{test.enrolledCount} Enrolled</span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
                      {status === 'submitted' ? (
                        <span className="text-xs font-bold text-emerald-400">
                          Score: {test.myAttempt.score}/{test.myAttempt.totalQuestions} ({test.myAttempt.percentage}%)
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Single attempt</span>
                      )}

                      <button
                        disabled={busyId === test._id}
                        onClick={() => handleEnrollAndStart(test)}
                        className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                          status === 'submitted'
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'bg-indigo-600 text-white hover:bg-indigo-500'
                        }`}
                      >
                        {busyId === test._id ? 'Opening...' : ctaLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Past Attempts History */}
        {attempts.length > 0 && (
          <section className="mt-10">
            <h3 className="text-base font-bold text-white">Your Exam History</h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Test</th>
                    <th className="px-4 py-3">Section</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {attempts.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-medium text-white">{a.test?.title || 'Deleted Test'}</td>
                      <td className="px-4 py-3 text-xs capitalize text-slate-300">
                        {a.test?.section === 'general' ? 'General Aptitude' : 'Course-Specific'} · {a.test?.topicLabel}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            a.status === 'submitted'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {a.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-200">
                        {a.status === 'submitted' ? `${a.score}/${a.totalQuestions} (${a.percentage}%)` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() =>
                            navigate(a.status === 'submitted' ? `/performance/${a._id}` : `/test/${a._id}`)
                          }
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          {a.status === 'submitted' ? 'View Report' : 'Resume'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

