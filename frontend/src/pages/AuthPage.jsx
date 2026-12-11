import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { SlidingTabs, ThemeToggle, scrollToPageTop } from '../components/UiPrimitives.jsx';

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
    setMode(initialMode);
    setRegisterStep('details');
    setOtp('');
    setInfo('');
    setError('');
  }, [initialMode]);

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
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-canvas)] px-4 py-5 sm:px-6 sm:py-7">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link to="/" className="btn-secondary !h-9 !px-3.5 !text-xs">
          ← Home
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto my-auto w-full max-w-[430px] py-6">
        <div
          className="surface-card animate-enter rounded-3xl p-6 sm:p-8"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          <div className="mb-6 text-center">
            <button
              type="button"
              onClick={scrollToPageTop}
              aria-label="Scroll to top"
              className="inline-flex cursor-pointer items-center gap-2.5"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl font-serif-display text-base font-semibold transition-transform duration-200 hover:scale-105"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                A
              </span>
              <span className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">Aptify</span>
            </button>

            <h1 className="mt-4 font-serif-display text-2xl font-semibold text-[var(--text-primary)] sm:text-[1.75rem]">
              {mode === 'login'
                ? 'Welcome back'
                : registerStep === 'otp'
                ? 'Verify your email'
                : 'Create your account'}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Sign in to continue your subject practice and track results.'
                : registerStep === 'otp'
                ? 'Enter the 6-digit code we sent to finish setting up.'
                : 'Practice any subject with timed exams and instant feedback.'}
            </p>
          </div>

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
      </main>

      <footer className="text-center text-[11px] text-[var(--text-muted)]">
        Aptify · Timed Subject Practice
      </footer>
    </div>
  );
}
