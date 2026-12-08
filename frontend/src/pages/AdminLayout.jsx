import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { ConfirmDialog } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

// Shared admin data loader + route-driven sidebar shell + destructive-action confirmation dialog.
export default function AdminLayout() {
  const [topics, setTopics] = useState([]);
  const [tests, setTests] = useState([]);
  const [students, setStudents] = useState([]);
  const [cacheData, setCacheData] = useState({ questions: [], summary: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmState, setConfirmState] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  async function loadAll() {
    try {
      const [topicsRes, testsRes, studentsRes, cacheRes] = await Promise.all([
        api('/topics'),
        api('/tests'),
        api('/admin/students'),
        api('/admin/cache'),
      ]);
      setTopics(topicsRes.topics);
      setTests(testsRes.tests);
      setStudents(studentsRes.students);
      setCacheData(cacheRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function requestConfirm({ title, message: body, confirmLabel = 'Delete', tone = 'danger', onConfirm }) {
    setConfirmState({ title, message: body, confirmLabel, tone, onConfirm });
  }

  async function handleConfirmedAction() {
    if (!confirmState) return;
    setConfirmBusy(true);
    setError('');
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmBusy(false);
    }
  }

  const publishedCount = tests.filter((t) => t.isPublished).length;
  const savedQuestionsCount = cacheData.summary.reduce((sum, g) => sum + (g.count || 0), 0);

  const activeId = pathname.startsWith('/admin/questions')
    ? 'questions'
    : pathname.startsWith('/admin/students')
    ? 'students'
    : 'tests';

  const sidebarItems = [
    { id: 'tests', label: 'Topics & Tests', icon: 'content', badge: tests.length, onClick: () => navigate('/admin') },
    {
      id: 'questions',
      label: 'Question Library',
      icon: 'cache',
      badge: savedQuestionsCount,
      onClick: () => navigate('/admin/questions'),
    },
    {
      id: 'students',
      label: 'Students',
      icon: 'students',
      badge: students.length,
      onClick: () => navigate('/admin/students'),
    },
  ];

  const snapshotWidget = (
    <div className="surface-subtle rounded-2xl p-3.5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">Overview</p>
      <div className="mt-2.5 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Published Tests</span>
          <span className="font-mono-timer font-semibold text-[var(--text-primary)]">{publishedCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Saved Questions</span>
          <span className="font-mono-timer font-semibold" style={{ color: 'var(--success)' }}>
            {savedQuestionsCount}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Students</span>
          <span className="font-mono-timer font-semibold" style={{ color: 'var(--accent)' }}>
            {students.length}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell sidebarItems={sidebarItems} activeSidebarId={activeId} sidebarWidget={snapshotWidget}>
      <div className="mx-auto max-w-5xl">
        <Outlet
          context={{
            topics,
            tests,
            students,
            cacheData,
            loading,
            error,
            setError,
            message,
            setMessage,
            loadAll,
            requestConfirm,
          }}
        />
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        tone={confirmState?.tone || 'danger'}
        busy={confirmBusy}
        onConfirm={handleConfirmedAction}
        onCancel={() => !confirmBusy && setConfirmState(null)}
      />
    </AppShell>
  );
}
