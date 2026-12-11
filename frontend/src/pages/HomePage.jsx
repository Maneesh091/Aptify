import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ThemeToggle } from '../components/UiPrimitives.jsx';

const TOPICS = [
  {
    title: 'Quantitative Aptitude',
    desc: 'Percentages, ratios, profit & loss, algebra, and data interpretation.',
    to: '/dashboard/general',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18ZM8.25 6h7.5v2.25h-7.5V6ZM6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
    ),
  },
  {
    title: 'Logical Reasoning',
    desc: 'Patterns, seating arrangements, syllogisms, and analytical puzzles.',
    to: '/dashboard/general',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
    ),
  },
  {
    title: 'Verbal Ability',
    desc: 'Reading comprehension, grammar precision, and critical reasoning.',
    to: '/dashboard/general',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
    ),
  },
  {
    title: 'Course-Specific',
    desc: 'DSA, DBMS, OS, Networks, or any custom subject you choose.',
    to: '/dashboard/course',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    ),
  },
];

const HIGHLIGHTS = [
  { title: 'General & Course Sections', desc: 'Switch effortlessly between placement aptitude and academic course exams.' },
  { title: 'AI-Generated & Cached', desc: 'Fresh topic-aware questions generated with Groq and cached for instant access.' },
  { title: 'Real Timed Simulation', desc: 'Server-synced countdown timer with auto-save and automatic submission.' },
  { title: 'Detailed Score Review', desc: 'Accuracy gauge, time spent, and clear explanations after every attempt.' },
];

// Clean landing homepage guiding new students to register and signed-in users to their dashboard.
export default function HomePage() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-base font-bold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              A
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">Aptify</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#features" className="transition hover:text-[var(--text-primary)]">Features</a>
            <a href="#topics" className="transition hover:text-[var(--text-primary)]">Topics</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {user ? (
              <Link to={dashboardPath} className="btn-primary">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/auth?mode=register" className="btn-primary">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="animate-enter lg:col-span-7">
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            Your Placement. Our Mission.
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] text-[var(--text-primary)] sm:text-5xl">
            Sharpen Your Aptitude.
            <span className="block" style={{ color: 'var(--accent)' }}>
              Build Your Future.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            Aptify helps students master General Aptitude and Course-Specific exams with timed practice tests, verified accounts, and instant performance analytics.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to={user ? dashboardPath : '/auth?mode=register'} className="btn-primary px-6">
              {user ? 'Open Dashboard →' : 'Start Practicing Free →'}
            </Link>
            <a href="#topics" className="btn-secondary px-5">
              Explore Topics
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--text-secondary)]">
            {['Topic-wise Tests', 'Course-Specific AI', 'Real Exam Timer', 'Detailed Review'].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Clean Hero Preview Card */}
        <div className="animate-enter lg:col-span-5" style={{ '--i': 1 }}>
          <div className="surface-card rounded-3xl p-6 sm:p-7" style={{ boxShadow: 'var(--shadow-float)' }}>
            <div className="grid grid-cols-2 gap-3">
              <div className="surface-subtle rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Progress</p>
                <p className="mt-1 text-2xl font-extrabold" style={{ color: 'var(--accent)' }}>+78%</p>
              </div>
              <div className="surface-subtle rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Mock Score</p>
                <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">82/100</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              {['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Course Assessments'].map((label) => (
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

      {/* Core Aptitude & Course Topics */}
      <section id="topics" className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Core Topics
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Master the key aptitude & course areas
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Build strong fundamentals and practice real exam-level questions.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOPICS.map((topic) => (
              <div key={topic.title} className="surface-card surface-interactive flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
                      {topic.icon}
                    </svg>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{topic.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{topic.desc}</p>
                </div>

                <Link
                  to={user ? topic.to : '/auth?mode=register'}
                  className="mt-5 inline-flex items-center text-xs font-semibold transition hover:opacity-80"
                  style={{ color: 'var(--accent)' }}
                >
                  Explore →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Aptify */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Why Aptify?
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Everything you need to crack your exams
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Clean practice workflows, verified student accounts, and instant analytics in one distraction-free workspace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="surface-card rounded-2xl p-5">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div
          className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl px-6 py-8 sm:flex-row sm:items-center sm:px-10"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">Ready to test your skills?</h2>
            <p className="mt-1 text-sm opacity-90">
              {user ? 'Jump straight back into your active dashboard.' : 'Create your verified student account in under a minute.'}
            </p>
          </div>
          <Link
            to={user ? dashboardPath : '/auth?mode=register'}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-white px-5 text-sm font-bold transition hover:opacity-95"
            style={{ color: '#82838bff' }}
          >
            {user ? 'Go to Dashboard →' : 'Create Student Account →'}
          </Link>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} Aptify · Aptitude & Course Assessments
      </footer>
    </div>
  );
}
