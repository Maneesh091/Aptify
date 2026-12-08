import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import { ThemeToggle } from './UiPrimitives.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Classic editorial layout shell pairing the floating sidebar on desktop with a compact mobile header.
export default function AppShell({ sidebarItems, activeSidebarId, sidebarWidget = null, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl font-serif-display text-sm font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              A
            </div>
            <span className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">Aptify</span>
          </Link>
        </div>

        <ThemeToggle compact />
      </header>

      <div className="flex min-h-[calc(100vh-3.75rem)] lg:min-h-screen">
        <Sidebar
          items={sidebarItems}
          activeId={activeSidebarId}
          widget={sidebarWidget}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
