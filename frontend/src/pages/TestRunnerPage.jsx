import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Timer from '../components/Timer.jsx';
import { api } from '../api/client.js';

// Active timed exam runner with live palette, incremental saves, and auto-submit.
export default function TestRunnerPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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

  const handleSelectOption = async (questionId, optionIndex) => {
    const updated = { ...answers, [questionId]: optionIndex };
    setAnswers(updated);
    try {
      await api(`/attempts/${attemptId}/answers`, {
        method: 'PATCH',
        body: { answers: [{ questionId, selectedOptionIndex: optionIndex }] },
      });
    } catch (err) {
      if (err.data?.expired) {
        navigate(`/performance/${attemptId}`, { replace: true });
      }
    }
  };

  const handleSubmit = useCallback(
    async (reason = 'manual') => {
      if (submitting) return;
      setSubmitting(true);
      try {
        await api(`/attempts/${attemptId}/submit`, {
          method: 'POST',
          body: { answers: toAnswerPayload(answers), reason },
        });
        navigate(`/performance/${attemptId}`, { replace: true });
      } catch (err) {
        setError(err.message);
        setSubmitting(false);
      }
    },
    [answers, attemptId, navigate, submitting]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <p className="mt-4 text-sm font-medium text-slate-300">
          Preparing your questions from Cache / Groq AI...
        </p>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center">
          <p className="break-words text-sm text-rose-200">{error || 'Unable to load test.'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const questions = exam.questions || [];
  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              {exam.section === 'general' ? 'Section 1 · General Aptitude' : 'Section 2 · Course-Specific'} · {exam.topicLabel}
            </p>
            <h1 className="text-base font-bold text-white sm:text-lg">{exam.testTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <Timer expiresAt={exam.expiresAt} onExpire={() => handleSubmit('timer_expired')} />
            <button
              disabled={submitting}
              onClick={() => handleSubmit('manual')}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          {currentQuestion && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="rounded-full border border-slate-700 px-2.5 py-0.5 text-[11px] uppercase">
                  Source: {exam.questionSource}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold leading-relaxed text-white sm:text-xl">
                {currentQuestion.questionText}
              </h2>

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const selected = answers[currentQuestion._id] === idx;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion._id, idx)}
                      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition cursor-pointer ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-sm shadow-indigo-500/20'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          selected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => i - 1)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    disabled={submitting}
                    onClick={() => handleSubmit('manual')}
                    className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
                  >
                    Finish & Submit
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-bold text-white">Question Palette</h3>
          <p className="mt-1 text-xs text-slate-400">
            {answeredCount} / {questions.length} answered
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = answers[q._id] !== undefined;
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isCurrent
                      ? 'ring-2 ring-white bg-indigo-600 text-white'
                      : isAnswered
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </main>
    </div>
  );
}

