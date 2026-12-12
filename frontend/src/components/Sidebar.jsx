import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AptifyLogo from './AptifyLogo.jsx';
import UserAvatar from './UserAvatar.jsx';
import ProfilePhotoModal from './ProfilePhotoModal.jsx';
import { ConfirmDialog, ThemeToggle, scrollToPageTop } from './UiPrimitives.jsx';

const ICONS = {
  dashboard: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6Zm9.75 0A2.25 2.25 0 0 1 15.75 3.75H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6Zm-9.75 9.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25Zm9.75 0a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z" />
  ),
  general: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
  ),
  course: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
  ),
  history: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  ),
  content: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75 2.25 12l4.179 2.25m0-4.5 5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0 4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0-5.571 3-5.571-3" />
  ),
  cache: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
  ),
  students: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
  ),
  report: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
  ),
  back: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
  ),
};

function NavIcon({ name, className = 'h-5 w-5 shrink-0' }) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.65} stroke="currentColor" className={className}>
      {ICONS[name] || ICONS.dashboard}
    </svg>
  );
}

function SidebarContent({
  items,
  activeId,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  widget,
  user,
  onOpenProfileModal,
  onRequestLogout,
}) {
  const btnRefs = useRef([]);
  const [pill, setPill] = useState({ top: 0, height: 0, ready: false });

  useLayoutEffect(() => {
    const update = () => {
      const idx = items.findIndex((item) => item.id === activeId);
      const btn = btnRefs.current[idx];
      if (!btn) {
        setPill((prev) => ({ ...prev, ready: false }));
        return;
      }
      setPill({ top: btn.offsetTop, height: btn.offsetHeight, ready: true });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [items, activeId, collapsed]);

  return (
    <div className="relative flex h-full flex-col justify-between p-3">
      {onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="surface-card absolute top-7 -right-3 z-30 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:scale-105 hover:text-[var(--text-primary)] lg:flex"
        >
          <svg
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`h-3.5 w-3.5 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>
      )}

      <div>
        <div
          className={`flex items-center gap-2 px-1.5 py-1.5 ${
            collapsed ? 'flex-col justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.();
              scrollToPageTop();
            }}
            aria-label="Scroll to top"
            className="flex min-w-0 cursor-pointer items-center text-left"
          >
            <AptifyLogo
              size="md"
              iconOnly={collapsed}
              subtitle={user?.role === 'admin' ? 'Admin Workspace' : 'Practice Portal'}
            />
          </button>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] lg:hidden"
            >
              <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <nav className="relative mt-5 space-y-1">
          {pill.ready && (
            <span
              aria-hidden="true"
              style={{
                height: `${pill.height}px`,
                transform: `translate3d(0, ${pill.top}px, 0)`,
                transition:
                  'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), height 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                backgroundColor: 'var(--accent-soft)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 rounded-xl border border-[var(--border-hairline)]"
            >
              <span
                className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </span>
          )}

          {items.map((item, idx) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  item.onClick?.();
                  onCloseMobile?.();
                }}
                className={`group/nav relative z-10 flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl pl-4 pr-3 text-left text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--text-primary)]'
                }`}
              >
                <NavIcon
                  name={item.icon}
                  className="h-5 w-5 shrink-0"
                  style={active ? { color: 'var(--accent)' } : undefined}
                />

                <span
                  className={`flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    collapsed ? 'w-0 opacity-0' : 'opacity-100'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-timer text-[10px] font-semibold text-[var(--text-secondary)]">
                      {item.badge}
                    </span>
                  )}
                </span>

                {collapsed && (
                  <span className="sidebar-tooltip surface-card absolute top-1/2 left-full z-50 ml-3 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {widget && (
          <div
            className={`overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'mt-0 max-h-0 opacity-0' : 'mt-6 max-h-64 opacity-100'
            }`}
          >
            {widget}
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
        <div className={`flex ${collapsed ? 'justify-center' : 'px-1'}`}>
          <ThemeToggle compact={collapsed} />
        </div>

        <button
          type="button"
          onClick={onOpenProfileModal}
          title="Change profile photo"
          className="group/nav relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-1.5 py-1.5 text-left transition hover:bg-[var(--bg-subtle)]"
        >
          <span className="relative shrink-0">
            <UserAvatar name={user?.name} avatar={user?.avatar} size="md" />
            <span
              className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border border-[var(--bg-surface)] text-[9px] opacity-0 transition group-hover/nav:opacity-100"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              ✎
            </span>
          </span>
          <div
            className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'w-0 opacity-0' : 'opacity-100'
            }`}
          >
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{user?.name}</p>
            <p className="truncate text-[10px] text-[var(--text-secondary)]">Change photo · {user?.email}</p>
          </div>
          {collapsed && (
            <span className="sidebar-tooltip surface-card absolute top-1/2 left-full z-50 ml-3 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]">
              Profile photo
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onRequestLogout}
          className="group/nav relative flex h-10 w-full cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-4 pr-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--danger)]/40 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
        >
          <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.75} stroke="currentColor" className="h-4 w-4 shrink-0">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
            />
          </svg>
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
              collapsed ? 'w-0 opacity-0' : 'opacity-100'
            }`}
          >
            Sign out
          </span>
          {collapsed && (
            <span className="sidebar-tooltip surface-card absolute top-1/2 left-full z-50 ml-3 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]">
              Sign out
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

// Floating classic sidebar with collapse persistence, Ctrl+B shortcut, and sign-out confirmation.
export default function Sidebar({
  items = [],
  activeId,
  widget = null,
  mobileOpen,
  setMobileOpen,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('aptify_sidebar_collapsed') === '1');
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('aptify_sidebar_collapsed', collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        setCollapsed((c) => !c);
      } else if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, setMobileOpen]);

  async function handleLogout() {
    await logout();
    setConfirmLogout(false);
    navigate('/auth');
  }

  return (
    <>
      <aside
        className={`relative z-30 hidden shrink-0 p-3 pr-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
          collapsed ? 'w-[88px]' : 'w-[268px]'
        }`}
      >
        <div className="surface-card sticky top-3 h-[calc(100vh-1.5rem)] rounded-3xl">
          <SidebarContent
            items={items}
            activeId={activeId}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((c) => !c)}
            widget={widget}
            user={user}
            onOpenProfileModal={() => setProfileOpen(true)}
            onRequestLogout={() => setConfirmLogout(true)}
          />
        </div>
      </aside>

      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-3 left-3 z-50 w-72 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-[115%]'
        }`}
      >
        <div className="surface-card h-full rounded-3xl" style={{ boxShadow: 'var(--shadow-float)' }}>
          <SidebarContent
            items={items}
            activeId={activeId}
            collapsed={false}
            onCloseMobile={() => setMobileOpen(false)}
            widget={widget}
            user={user}
            onOpenProfileModal={() => {
              setMobileOpen(false);
              setProfileOpen(true);
            }}
            onRequestLogout={() => setConfirmLogout(true)}
          />
        </div>
      </aside>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out of Aptify?"
        message="You will be returned to the sign-in screen. Any completed tests remain saved to your account."
        confirmLabel="Sign out"
        tone="warning"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />

      <ProfilePhotoModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
