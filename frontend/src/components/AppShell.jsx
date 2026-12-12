import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import { HamburgerButton, ThemeToggle, scrollToPageTop } from './UiPrimitives.jsx';

// Classic editorial layout shell pairing the floating sidebar on desktop with a compact mobile header.
export default function AppShell({ sidebarItems, activeSidebarId, sidebarWidget = null, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <HamburgerButton open={mobileOpen} onClick={() => setMobileOpen((o) => !o)} label="Open navigation" />
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              scrollToPageTop();
            }}
            aria-label="Scroll to top"
            className="flex cursor-pointer items-center gap-2 text-left"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl font-serif-display text-sm font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              A
            </div>
            <span className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">Aptify</span>
          </button>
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
