import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { SlidingTabs, ThemeToggle } from '../components/UiPrimitives.jsx';

const AUTH_TABS = [
  { id: 'login', label: 'Sign In' },
  { id: 'register', label: 'Create Account' },
];

// Classic editorial Sign In & Sign Up view with 6-digit email OTP verification.
export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [registerStep, setRegisterStep] = useState('details');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [otp, setOtp] = useState('');
  const [resendWait, setResendWait] = useState(0);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, requestRegisterOtp, verifyRegisterOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendWait <= 0) return;
    const timer = setTimeout(() => setResendWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendWait]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login({ email: form.email, password: form.password });
        navigate(user.role === 'admin' ? '/admin' : '/dashboard');
      } else if (registerStep === 'details') {
        await requestRegisterOtp(form);
        setRegisterStep('otp');
        setOtp('');
        setResendWait(30);
        setInfo(`We sent a 6-digit verification code to ${form.email.trim()}.`);
      } else {
        const user = await verifyRegisterOtp({ email: form.email, otp });
        navigate(user.role === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (resendWait > 0 || submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await requestRegisterOtp(form);
      setResendWait(30);
      setInfo(`A new 6-digit code was sent to ${form.email.trim()}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-10">
      <div className="absolute top-4 right-4 left-4 flex items-center justify-between sm:top-6 sm:right-6 sm:left-6">
        <Link to="/" className="btn-secondary h-9 px-3.5 text-xs">
          ← Home
        </Link>
        <ThemeToggle />
      </div>

      <div
        className="surface-card animate-enter grid w-full max-w-4xl overflow-hidden rounded-3xl md:grid-cols-2"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="flex flex-col justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-8 sm:p-10 md:border-r md:border-b-0">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl font-serif-display text-base font-semibold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                A
              </div>
              <span className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">Aptify</span>
            </Link>

            <h1 className="mt-7 font-serif-display text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
              Focused practice for aptitude and course exams.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Take timed practice tests across General Aptitude and your academic courses, review clear explanations, and track your progress over time.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="surface-card rounded-2xl p-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">General Aptitude</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Quantitative analysis, logical reasoning, verbal skills, and applied maths.
              </p>
            </div>
            <div className="surface-card rounded-2xl p-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Course-Specific</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Choose any subject and difficulty level for a tailored practice session.
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <SlidingTabs
            tabs={AUTH_TABS}
            value={mode}
            fullWidth
            onChange={(nextMode) => {
              setMode(nextMode);
              setRegisterStep('details');
              setOtp('');
              setInfo('');
              setError('');
            }}
          />

          <form key={`${mode}-${registerStep}`} onSubmit={handleSubmit} className="animate-question mt-6 space-y-4">
            {mode === 'register' && registerStep === 'otp' ? (
              <>
                <div className="surface-subtle rounded-2xl p-4">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Verify your email</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Enter the 6-digit code sent to <span className="font-semibold text-[var(--text-primary)]">{form.email}</span>.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="input-classic font-mono-timer text-center text-lg font-semibold tracking-[0.45em]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterStep('details');
                      setOtp('');
                      setInfo('');
                      setError('');
                    }}
                    className="cursor-pointer font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    ← Edit details
                  </button>
                  <button
                    type="button"
                    disabled={resendWait > 0 || submitting}
                    onClick={handleResendOtp}
                    className="cursor-pointer font-semibold text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {resendWait > 0 ? `Resend code in ${resendWait}s` : 'Resend code'}
                  </button>
                </div>
              </>
            ) : (
              <>
                {mode === 'register' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Sharma"
                      className="input-classic"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-classic"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="At least 6 characters"
                    className="input-classic"
                  />
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Account Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: 'student', label: 'Student', desc: 'Take timed tests' },
                        { value: 'admin', label: 'Admin', desc: 'Manage tests & students' },
                      ].map((option) => {
                        const selected = form.role === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setForm({ ...form, role: option.value })}
                            className="cursor-pointer rounded-xl border p-3 text-left transition"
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
                                    color: 'var(--text-secondary)',
                                  }
                            }
                          >
                            <p className="text-sm font-semibold text-[var(--text-primary)]">{option.label}</p>
                            <p className="text-[11px]">{option.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {info && (
              <div
                className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{ borderColor: 'var(--success)', backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
              >
                {info}
              </div>
            )}

            {error && (
              <div
                className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || (mode === 'register' && registerStep === 'otp' && otp.length !== 6)}
              className="btn-primary w-full"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : registerStep === 'details'
                ? 'Send Verification Code'
                : 'Verify & Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
