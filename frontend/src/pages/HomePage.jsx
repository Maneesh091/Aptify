import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { HamburgerButton, Reveal, ThemeToggle, scrollToPageTop } from '../components/UiPrimitives.jsx';

const SUBJECTS = [
  {
    title: 'Quantitative Analysis',
    desc: 'Percentages, ratios, probability, algebra, and data interpretation.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18ZM8.25 6h7.5v2.25h-7.5V6ZM6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
    ),
  },
  {
    title: 'Logical Reasoning',
    desc: 'Patterns, seating arrangements, syllogisms, and analytical puzzles.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
    ),
  },
  {
    title: 'Verbal Ability',
    desc: 'Reading comprehension, grammar precision, and critical reasoning.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
    ),
  },
  {
    title: 'Technical & Any Subject',
    desc: 'DSA, DBMS, Operating Systems, Networks, or any topic you enter.',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    ),
  },
];

const HIGHLIGHTS = [
  { title: 'One Unified Flow', desc: 'Pick any subject, difficulty, and question count without switching menus.' },
  { title: 'Fresh Topic Coverage', desc: 'Questions span distinct subtopics of your chosen subject.' },
  { title: 'Real Timed Simulation', desc: 'Server-synced timer with auto-save, Mark for Review, and auto-submit.' },
  { title: 'Detailed Score Review', desc: 'Accuracy gauge, time taken, and clear explanations after every attempt.' },
];

// Clean, responsive landing page with smooth scroll transitions and mobile navigation.
export default function HomePage() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';
  const practicePath = user ? (user.role === 'admin' ? '/admin' : '/dashboard/practice') : '/auth?mode=register';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              scrollToPageTop();
            }}
            aria-label="Scroll to top"
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl font-serif-display text-base font-semibold transition-transform duration-200 hover:scale-105"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              A
            </div>
            <span className="font-serif-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Aptify
            </span>
          </button>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#features" className="transition hover:text-[var(--text-primary)]">
              Features
            </a>
            <a href="#subjects" className="transition hover:text-[var(--text-primary)]">
              Subjects
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <Link to={dashboardPath} className="btn-primary !h-9 !px-4 !text-xs">
                  Dashboard →
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=login" className="btn-secondary !h-9 !px-4 !text-xs">
                    Login
                  </Link>
                  <Link to="/auth?mode=register" className="btn-primary !h-9 !px-4 !text-xs">
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            <HamburgerButton
              open={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              label="Toggle menu"
              className="sm:hidden"
            />
          </div>
        </div>

        {/* Smooth mobile dropdown menu */}
        <div className="expander-grid sm:hidden" data-open={menuOpen}>
          <div className="overflow-hidden">
            <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 pt-2 pb-4 shadow-[var(--shadow-card)]">
              <nav className="space-y-1">
                <a
                  href="#features"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <span>Features</span>
                  <span className="text-xs text-[var(--text-muted)]">›</span>
                </a>
                <a
                  href="#subjects"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <span>Subjects</span>
                  <span className="text-xs text-[var(--text-muted)]">›</span>
                </a>
              </nav>

              <div className="mt-3 flex items-center justify-end gap-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 p-2">
                {user ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary !h-9 w-full !text-xs"
                  >
                    Go to Dashboard →
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/auth?mode=login"
                      onClick={() => setMenuOpen(false)}
                      className="btn-secondary !h-9 flex-1 !text-xs"
                    >
                      Login
                    </Link>
                    <Link
                      to="/auth?mode=register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary !h-9 flex-1 !text-xs"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="animate-enter lg:col-span-7">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Simple, Focused Exam Practice
          </span>

          <h1 className="mt-5 font-serif-display text-3xl font-semibold leading-[1.12] text-[var(--text-primary)] sm:text-5xl">
            Pick Any Subject.
            <span className="block" style={{ color: 'var(--accent)' }}>
              Practice With Clarity.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Aptify brings aptitude and course assessments into one clean workspace—choose a subject, set difficulty and question count, and track your growth.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link to={user ? dashboardPath : '/auth?mode=register'} className="btn-primary !h-10 !px-5 !text-xs sm:!h-11 sm:!px-6 sm:!text-sm">
              {user ? 'Open Dashboard →' : 'Start Practicing Free →'}
            </Link>
            <a href="#subjects" className="btn-secondary !h-10 !px-4 !text-xs sm:!h-11 sm:!px-5 sm:!text-sm">
              Explore Subjects
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--text-secondary)]">
            {['Any Subject', 'Custom Question Count', 'Real Exam Timer', 'Detailed Review'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="animate-enter lg:col-span-5" style={{ '--i': 2 }}>
          <div className="surface-card surface-interactive rounded-3xl p-5 sm:p-7" style={{ boxShadow: 'var(--shadow-float)' }}>
            <div className="grid grid-cols-2 gap-3">
              <div className="surface-subtle rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Progress</p>
                <p className="mt-1 font-mono-timer text-2xl font-bold" style={{ color: 'var(--accent)' }}>
                  +78%
                </p>
              </div>
              <div className="surface-subtle rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Mock Score</p>
                <p className="mt-1 font-mono-timer text-2xl font-bold text-[var(--text-primary)]">82/100</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              {['Quantitative Analysis', 'Logical Reasoning', 'Operating Systems', 'Computer Networks'].map((label) => (
                <div key={label} className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                  <span>{label}</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                  >
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="subjects" className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Unified Subjects
            </span>
            <h2 className="mt-3 font-serif-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              Master aptitude and technical subjects in one place
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Enter any subject, pick easy, medium, or hard, and choose how many questions you want to practice.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECTS.map((subject, idx) => (
              <Reveal key={subject.title} delay={idx * 70}>
                <div className="surface-card surface-interactive flex h-full flex-col justify-between rounded-2xl p-5">
                  <div>
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
                        {subject.icon}
                      </svg>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">{subject.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{subject.desc}</p>
                  </div>

                  <Link
                    to={practicePath}
                    className="mt-5 inline-flex items-center text-xs font-semibold transition hover:translate-x-0.5"
                    style={{ color: 'var(--accent)' }}
                  >
                    Practice →
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Why Aptify?
            </span>
            <h2 className="mt-3 font-serif-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              Everything you need for calm, focused preparation
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Clean practice workflows, verified student accounts, and instant analytics in one distraction-free workspace.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {HIGHLIGHTS.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 65}>
                <div className="surface-card surface-interactive h-full rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={80}>
          <div
            className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl px-6 py-8 sm:flex-row sm:items-center sm:px-10"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <div>
              <h2 className="font-serif-display text-2xl font-semibold">Ready to test your skills?</h2>
              <p className="mt-1 text-sm opacity-90">
                {user ? 'Jump straight back into your active dashboard.' : 'Create your verified student account in under a minute.'}
              </p>
            </div>
            <Link
              to={user ? dashboardPath : '/auth?mode=register'}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-white px-5 text-xs font-bold transition hover:scale-[1.02] sm:h-11 sm:text-sm"
              style={{ color: '#C6613F' }}
            >
              {user ? 'Go to Dashboard →' : 'Create Student Account →'}
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} Aptify · Subject & Aptitude Practice
      </footer>
    </div>
  );
}
