import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import AptifyLogo from './AptifyLogo.jsx';
import { HamburgerButton, ThemeToggle, scrollToPageTop } from './UiPrimitives.jsx';

// Classic editorial layout shell pairing the floating sidebar on desktop with a compact mobile header.
export default function AppShell({
  sidebarItems,
  activeSidebarId,
  sidebarWidget = null,
  headerAction = null,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <HamburgerButton open={mobileOpen} onClick={() => setMobileOpen((o) => !o)} label="Open navigation" />
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              scrollToPageTop();
            }}
            aria-label="Scroll to top"
            className="flex cursor-pointer items-center text-left"
          >
            <AptifyLogo size="sm" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {headerAction}
          <ThemeToggle compact />
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-3.75rem)] lg:min-h-screen">
        <Sidebar
          items={sidebarItems}
          activeId={activeSidebarId}
          widget={sidebarWidget}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {headerAction && (
            <div className="sticky top-0 z-20 hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 px-8 py-3 backdrop-blur-md lg:block lg:px-10">
              <div className="mx-auto flex max-w-5xl items-center justify-end gap-3">{headerAction}</div>
            </div>
          )}

          <main className={`min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 ${headerAction ? 'lg:pt-6' : ''}`}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
