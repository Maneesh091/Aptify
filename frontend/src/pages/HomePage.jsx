import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AptifyLogo from '../components/AptifyLogo.jsx';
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

const PREVIEW_SUBJECTS = [
  {
    label: 'Quantitative Aptitude',
    subtopic: 'Percentages & Profit and Loss',
    accuracy: 78,
    streak: 82,
    tone: '#38BDF8',
    icon: 'M4 6h16M4 12h16M4 18h10',
  },
  {
    label: 'Logical Reasoning',
    subtopic: 'Syllogisms & Venn Diagrams',
    accuracy: 86,
    streak: 89,
    tone: '#C084FC',
    icon: 'M9.5 4a4.5 4.5 0 0 0-3.2 7.7L12 18l5.7-6.3A4.5 4.5 0 0 0 14.5 4c-1 0-1.9.4-2.5 1A3.6 3.6 0 0 0 9.5 4Z',
  },
  {
    label: 'Operating Systems',
    subtopic: "Deadlocks & Banker's Algorithm",
    accuracy: 74,
    streak: 79,
    tone: '#34D399',
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.4 2.4 3.5 5.6 3.5 9s-1.1 6.6-3.5 9m0-18C9.6 5.4 8.5 8.6 8.5 12s1.1 6.6 3.5 9M3.5 12h17',
  },
  {
    label: 'Python Programming',
    subtopic: 'Functions, Closures & Decorators',
    accuracy: 91,
    streak: 94,
    tone: '#60A5FA',
    icon: 'M4 5h16v10H4V5Zm-1 13h18',
  },
];

// Smoothly interpolates numeric metrics between consecutive values without snapping to zero.
function SmoothNumber({ value, prefix = '', suffix = '' }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const endVal = value;
    if (startVal === endVal) return undefined;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      currentRef.current = endVal;
      setDisplay(endVal);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 520;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (endVal - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

const HIGHLIGHTS = [
  { title: 'One Unified Flow', desc: 'Pick any subject, difficulty, and question count without switching menus.' },
  { title: 'Fresh Topic Coverage', desc: 'Questions span distinct subtopics of your chosen subject.' },
  { title: 'Real Timed Simulation', desc: 'Server-synced timer with auto-save, Mark for Review, and auto-submit.' },
  { title: 'Detailed Score Review', desc: 'Accuracy gauge, time taken, and clear explanations after every attempt.' },
];

const REVIEWS = [
  {
    name: 'Ananya Verma',
    role: 'B.Tech CSE · Final Year',
    initials: 'AV',
    quote:
      'Switching between Quantitative Analysis and DBMS practice in one workspace saved me hours. The timed exam runner and clear explanations helped me spot weak concepts fast.',
  },
  {
    name: 'Karthik Nair',
    role: 'MCA · Placement Prep',
    initials: 'KN',
    quote:
      'Using Mark for Review and option elimination during timed Aptify tests felt just like a real placement exam. Tracking my accuracy kept me consistent every week.',
  },
  {
    name: 'Meera Kulkarni',
    role: 'B.Tech ECE · 3rd Year',
    initials: 'MK',
    quote:
      'Being able to enter any course like Operating Systems or Computer Networks and immediately get fresh questions made semester and interview prep effortless.',
  },
  {
    name: 'Siddharth Rao',
    role: 'Graduate · Software Track',
    initials: 'SR',
    quote:
      'The post-test report shows exact time spent and why each answer is right or wrong. It turned short 10-minute drills into measurable progress.',
  },
];

// Landing homepage with layout-locked looping subject preview, dynamic metrics, review carousel, and minimal footer.
export default function HomePage() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const [activeSubjectIdx, setActiveSubjectIdx] = useState(0);
  const reviewPages = [REVIEWS.slice(0, 2), REVIEWS.slice(2, 4)];
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';
  const activeSubject = PREVIEW_SUBJECTS[activeSubjectIdx];

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setActiveSubjectIdx((idx) => (idx + 1) % PREVIEW_SUBJECTS.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (reviewsPaused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setReviewPage((p) => (p + 1) % reviewPages.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [reviewsPaused, reviewPages.length]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Subtle ambient coral glow matching hero reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-20 blur-[110px]"
        style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }}
      />

      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              scrollToPageTop();
            }}
            aria-label="Scroll to top"
            className="flex cursor-pointer items-center text-left"
          >
            <AptifyLogo size="md" />
          </button>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <a href="#features" className="transition hover:text-[var(--text-primary)]">
              Features
            </a>
            <a href="#subjects" className="transition hover:text-[var(--text-primary)]">
              Subjects
            </a>
            <a href="#reviews" className="transition hover:text-[var(--text-primary)]">
              Reviews
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <Link to={dashboardPath} className="btn-primary !h-9 !rounded-full !px-4 !text-xs">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth?mode=login"
                    className="px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                  >
                    Login
                  </Link>
                  <Link to="/auth?mode=register" className="btn-primary !h-9 !rounded-full !px-4 !text-xs">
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
                <a
                  href="#reviews"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
                >
                  <span>Reviews</span>
                  <span className="text-xs text-[var(--text-muted)]">›</span>
                </a>
              </nav>

              <div className="mt-3 flex items-center justify-end gap-2.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 p-2">
                {user ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary !h-9 w-full !rounded-full !text-xs"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/auth?mode=login"
                      onClick={() => setMenuOpen(false)}
                      className="btn-secondary !h-9 flex-1 !rounded-full !text-xs"
                    >
                      Login
                    </Link>
                    <Link
                      to="/auth?mode=register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary !h-9 flex-1 !rounded-full !text-xs"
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

      {/* Hero Section */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="animate-enter lg:col-span-6">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border-strong)',
              color: 'var(--accent)',
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
              <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
            </svg>
            Smarter. Focused. Exam-Ready.
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.25rem]">
            Pick Any Subject.
            <span className="mt-1 block" style={{ color: 'var(--accent)' }}>
              Practice With{' '}
              <span className="relative inline-block">
                Clarity.
                <svg
                  viewBox="0 0 180 14"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 w-full"
                >
                  <path
                    d="M3 10C48 3 128 2 177 8"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Aptify brings you structured and focused assessments to ace the right concepts, track your progress, and boost your confidence.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to={user ? dashboardPath : '/auth?mode=register'}
              className="btn-primary !h-11 gap-2 !rounded-full !px-6 !text-sm shadow-lg"
              style={{ boxShadow: '0 10px 28px -8px rgba(255, 120, 79, 0.45)' }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M13.5 3.5c3.5 0 6.5 3 6.5 6.5 0 3.7-3.4 7.7-8.4 10.6l-1.9-1.9-2.8 1.2 1.2-2.8-1.9-1.9C9.1 10.2 13.1 6.8 13.5 3.5Z" />
              </svg>
              {user ? 'Open Dashboard' : 'Start Practicing Free'}
            </Link>
            <a
              href="#subjects"
              className="btn-secondary !h-11 gap-2 !rounded-full !px-5 !text-sm"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 opacity-80">
                <path d="M8 5v14l11-7-11-7Z" />
              </svg>
              Explore Subjects
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-[var(--text-secondary)]">
            {[
              { label: 'Any Subject', icon: 'M13 2 4 14h6l-1 8 9-12h-6l1-8Z' },
              { label: 'Real-Time Analytics', icon: 'M5 20V10m7 10V4m7 16v-7' },
              { label: 'Exam Focused', icon: 'M12 3 4 7v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V7l-8-4Z' },
              { label: 'Built for You', icon: 'm12 3 2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.2 6.9 19l1-5.8-4.2-4.1 5.8-.8L12 3Z' },
            ].map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  style={{ color: 'var(--accent)' }}
                >
                  <path d={item.icon} />
                </svg>
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Preview Card with curved coral ring accents */}
        <div className="animate-enter relative lg:col-span-6" style={{ '--i': 2 }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-56 w-56 rounded-full border border-[var(--accent)]/20 opacity-70"
            style={{ background: 'radial-gradient(circle at 30% 30%, rgba(255,120,79,0.22), transparent 68%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -left-10 h-44 w-44 rounded-full border border-[var(--accent)]/20 opacity-60"
            style={{ background: 'radial-gradient(circle at 70% 70%, rgba(255,120,79,0.18), transparent 70%)' }}
          />

          <div
            className="surface-card surface-interactive relative rounded-3xl p-5 sm:p-6"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            <div className="grid grid-cols-2 gap-3.5">
              <div className="surface-subtle flex items-center justify-between rounded-2xl p-4">
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">Topic Accuracy</p>
                  <p className="mt-1 font-mono-timer text-2xl font-extrabold" style={{ color: 'var(--accent)' }}>
                    <SmoothNumber value={activeSubject.accuracy} prefix="+" suffix="%" />
                  </p>
                </div>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  className="h-5 w-5"
                  style={{ color: 'var(--accent)' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 17 9 11l4 4 8-8m0 0h-5m5 0v5" />
                </svg>
              </div>

              <div className="surface-subtle flex items-center justify-between rounded-2xl p-4">
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">Mastery Score</p>
                  <p className="mt-1 font-mono-timer text-2xl font-extrabold text-[var(--text-primary)]">
                    <SmoothNumber value={activeSubject.streak} />{' '}
                    <span className="text-sm font-semibold text-[var(--text-muted)]">/ 100</span>
                  </p>
                </div>
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" style={{ color: 'var(--accent)' }}>
                  <path d="M12.5 2.5c.4 3.1-1.2 5.2-2.8 6.8-.9.9-1.5 2-1.5 3.3 0 2.1 1.7 3.9 3.8 3.9s3.8-1.7 3.8-3.8c0-1.6-.8-3.2-2-4.6 2.8 1.2 4.7 4 4.7 7.1a6.5 6.5 0 1 1-13 0c0-3.6 2.6-6.9 7-12.7Z" />
                </svg>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[var(--text-primary)]">Pick Subject & Subtopic</p>
                <span
                  className="max-w-[165px] truncate rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors duration-300"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {activeSubject.label}
                </span>
              </div>

              <div className="relative space-y-2.5">
                {PREVIEW_SUBJECTS.map((row, idx) => {
                  const isSelected = idx === activeSubjectIdx;
                  return (
                    <div
                      key={row.label}
                      className={`relative flex h-[58px] items-center justify-between gap-3 rounded-xl border px-3 transition-colors duration-300 ${
                        isSelected ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-surface)]/55 opacity-75'
                      }`}
                      style={{
                        borderColor: isSelected ? 'var(--accent)' : 'var(--border-hairline)',
                        boxShadow: isSelected ? '0 8px 22px -12px var(--accent)' : 'none',
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-300"
                          style={{
                            backgroundColor: `${row.tone}1A`,
                            color: row.tone,
                            transform: isSelected ? 'scale(1.06)' : 'scale(1)',
                          }}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d={row.icon} />
                          </svg>
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{row.label}</p>
                          <p
                            className={`h-4 truncate text-[10px] leading-4 transition-opacity duration-300 ${
                              isSelected ? 'opacity-100' : 'opacity-45'
                            }`}
                            style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)' }}
                          >
                            {row.subtopic}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {isSelected && (
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="animate-question h-4 w-4"
                            style={{ color: 'var(--accent)' }}
                          >
                            <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.36Z" />
                          </svg>
                        )}
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300"
                          style={
                            isSelected
                              ? {
                                  borderColor: 'var(--accent)',
                                  backgroundColor: 'var(--accent)',
                                  color: 'var(--accent-ink)',
                                }
                              : { borderColor: 'var(--border-strong)', backgroundColor: 'transparent' }
                          }
                        >
                          {isSelected && (
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                              <path
                                fillRule="evenodd"
                                d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section id="subjects" className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl">
            <span
              className="inline-block rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent)',
              }}
            >
              Unified Subjects
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              Master aptitude and technical subjects in one place
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Enter any subject, pick easy, medium, or hard, and choose how many questions you want to practice.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECTS.map((subject, idx) => (
              <Reveal key={subject.title} delay={idx * 70}>
                <div className="surface-card surface-interactive flex h-full flex-col rounded-2xl p-5">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
                      {subject.icon}
                    </svg>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">{subject.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{subject.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Aptify + Bottom CTA */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <span
              className="inline-block rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent)',
              }}
            >
              Why Aptify?
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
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
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Student Reviews Carousel */}
        <section
          id="reviews"
          onMouseEnter={() => setReviewsPaused(true)}
          onMouseLeave={() => setReviewsPaused(false)}
          className="mt-16 border-t border-[var(--border-hairline)] pt-14"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <span
                className="inline-block rounded-full border px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--accent)',
                }}
              >
                Loved by Learners
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                Real stories. Real progress.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Hear from students using Aptify to sharpen aptitude and ace course assessments.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous reviews"
                    onClick={() => setReviewPage((p) => (p === 0 ? reviewPages.length - 1 : p - 1))}
                    className="btn-secondary !h-9 !w-9 !rounded-full !p-0"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next reviews"
                    onClick={() => setReviewPage((p) => (p + 1) % reviewPages.length)}
                    className="btn-secondary !h-9 !w-9 !rounded-full !p-0"
                  >
                    ›
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {reviewPages.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      aria-label={`Show review page ${dotIdx + 1}`}
                      onClick={() => setReviewPage(dotIdx)}
                      className="h-1.5 cursor-pointer rounded-full transition-all duration-300"
                      style={{
                        width: reviewPage === dotIdx ? '1.5rem' : '0.45rem',
                        backgroundColor: reviewPage === dotIdx ? 'var(--accent)' : 'var(--border-strong)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </Reveal>

            <div className="overflow-hidden lg:col-span-8">
              <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translate3d(-${reviewPage * 100}%, 0, 0)` }}
              >
                {reviewPages.map((group, groupIdx) => (
                  <div
                    key={groupIdx}
                    className={`grid w-full shrink-0 gap-4 px-0.5 sm:grid-cols-2 transition-opacity duration-500 ${
                      reviewPage === groupIdx ? 'opacity-100' : 'opacity-40'
                    }`}
                  >
                    {group.map((review) => (
                      <div
                        key={review.name}
                        className="surface-card surface-interactive relative flex h-full flex-col justify-between rounded-2xl p-5 sm:p-6"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                            >
                              {review.initials}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[var(--text-primary)]">{review.name}</p>
                              <p className="text-[11px] text-[var(--text-secondary)]">{review.role}</p>
                            </div>
                          </div>

                          <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                            "{review.quote}"
                          </p>
                        </div>

                        <div className="mt-4 flex items-center gap-1" style={{ color: 'var(--warning)' }}>
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <svg key={starIdx} viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Reveal delay={80}>
          <div
            className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl px-6 py-8 sm:flex-row sm:items-center sm:px-10"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <div>
              <h2 className="text-2xl font-extrabold">Ready to test your skills?</h2>
              <p className="mt-1 text-sm opacity-90">
                {user ? 'Jump straight back into your active dashboard.' : 'Create your verified student account in under a minute.'}
              </p>
            </div>
            <Link
              to={user ? dashboardPath : '/auth?mode=register'}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#12100F] px-6 text-xs font-bold text-white transition hover:scale-[1.02] sm:h-11 sm:text-sm"
            >
              {user ? 'Go to Dashboard' : 'Create Student Account'}
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-xs text-[var(--text-muted)]">
        © {new Date().getFullYear()} Aptify
      </footer>
    </div>
  );
}
