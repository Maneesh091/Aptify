import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

// Displays post-submission score gauge, time stats, and question-by-question review.
export default function PerformancePage() {
  const { attemptId } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/attempts/${attemptId}/result`)
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [attemptId]);

  const formatDuration = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300">
        <Navbar />
        <div className="p-12 text-center text-sm">Loading performance dashboard...</div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300">
        <Navbar />
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error || 'Report not available'}
        </div>
      </div>
    );
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.percentage / 100) * circumference;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Performance Dashboard · {result.test?.topicLabel}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white">{result.test?.title}</h1>
          </div>

          <Link
            to={user?.role === 'admin' ? '/admin' : '/dashboard'}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
          >
            Back to Dashboard
          </Link>
        </div>

        <section className="mt-6 grid items-center gap-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 sm:grid-cols-4 sm:p-8">
          <div className="flex flex-col items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="-rotate-90 h-36 w-36">
                <circle cx="72" cy="72" r={radius} strokeWidth="10" className="fill-none stroke-slate-800" />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="fill-none stroke-emerald-400 transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-extrabold text-white">{result.percentage}%</span>
                <p className="text-[11px] text-slate-400">Accuracy</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:col-span-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Final Score</p>
              <p className="mt-1 text-2xl font-extrabold text-white">
                {result.score} / {result.totalQuestions}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Time Taken</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-300">
                {formatDuration(result.timeTakenSeconds)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Submission Mode</p>
              <p className="mt-1 text-sm font-bold text-amber-300">
                {result.submissionReason === 'timer_expired' ? 'Auto-Submitted (Time Up)' : 'Submitted Manually'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Questions: {result.questionSource}</p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="text-lg font-bold text-white">Question-by-Question Review</h2>
          {result.breakdown.map((item, idx) => (
            <div
              key={item.questionId || idx}
              className={`rounded-2xl border p-5 ${
                item.isCorrect
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-rose-500/30 bg-rose-500/5'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-sm font-semibold text-white sm:text-base">
                  {idx + 1}. {item.questionText}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    item.isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {item.isCorrect ? 'Correct' : item.selectedOptionIndex === null ? 'Unanswered' : 'Incorrect'}
                </span>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {item.options.map((opt, optIdx) => {
                  const isCorrectOpt = optIdx === item.correctOptionIndex;
                  const isSelectedOpt = optIdx === item.selectedOptionIndex;
                  return (
                    <div
                      key={optIdx}
                      className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                        isCorrectOpt
                          ? 'border-emerald-500/60 bg-emerald-500/15 font-semibold text-emerald-200'
                          : isSelectedOpt
                          ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                          : 'border-slate-800 bg-slate-950/60 text-slate-400'
                      }`}
                    >
                      <span className="mr-2 font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                      {opt}
                    </div>
                  );
                })}
              </div>

              {item.explanation && (
                <p className="mt-3 text-xs text-slate-300">
                  <span className="font-semibold text-indigo-300">Explanation:</span> {item.explanation}
                </p>
              )}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

