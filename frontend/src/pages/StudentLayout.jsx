import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { ConfirmDialog, NotificationBell } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

// Shared student data loader + route-driven sidebar shell + admin test notifications.
export default function StudentLayout() {
  const [topics, setTopics] = useState([]);
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [dailyThought, setDailyThought] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [pendingStart, setPendingStart] = useState(null);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api('/notifications');
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Quietly ignore background poll errors.
    }
  }, []);

  async function loadDashboard() {
    setLoading(true);
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    try {
      const [topicsRes, testsRes, attemptsRes, thoughtRes, notifRes] = await Promise.all([
        api('/topics'),
        api('/tests'),
        api('/attempts/my'),
        api(`/thought-of-the-day?date=${localDate}`).catch(() => null),
        api('/notifications').catch(() => ({ notifications: [], unreadCount: 0 })),
      ]);
      setTopics(topicsRes.topics);
      setTests(testsRes.tests);
      setAttempts(attemptsRes.attempts);
      setDailyThought(thoughtRes);
      setNotifications(notifRes.notifications || []);
      setUnreadCount(notifRes.unreadCount || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    const timer = setInterval(fetchNotifications, 15_000);
    const onFocus = () => fetchNotifications();
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchNotifications();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [fetchNotifications]);

  async function handleMarkNotificationsRead() {
    try {
      await api('/notifications/read', { method: 'PATCH' });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    } catch {
      // Ignore transient errors.
    }
  }

  function handleSelectNotification() {
    handleMarkNotificationsRead();
    api('/tests')
      .then((res) => setTests(res.tests))
      .catch(() => {});
    navigate('/dashboard/practice');
  }

  async function executeConfirmedStart() {
    if (!pendingStart) return;
    setError('');
    setBusyId(pendingStart.busyKey);
    try {
      if (pendingStart.type === 'custom') {
        const res = await api('/tests/course-exam', {
          method: 'POST',
          body: pendingStart.payload,
        });
        setPendingStart(null);
        navigate(`/test/${res.attempt._id}`);
        return;
      }

      const test = pendingStart.test;
      let attemptId = test.myAttempt?._id;
      if (!attemptId) {
        const res = await api(`/attempts/enroll/${test._id}`, { method: 'POST' });
        attemptId = res.attempt._id;
      }
      setPendingStart(null);
      navigate(`/test/${attemptId}`);
    } catch (err) {
      setError(err.message);
      setPendingStart(null);
    } finally {
      setBusyId('');
    }
  }

  function handleTestAction(test) {
    const status = test.myAttempt?.status;
    if (status === 'submitted') {
      navigate(`/performance/${test.myAttempt._id}`);
      return;
    }
    if (status === 'in_progress') {
      navigate(`/test/${test.myAttempt._id}`);
      return;
    }
    setPendingStart({
      type: 'existing',
      test,
      busyKey: test._id,
      title: `Start "${test.title}"?`,
      message: `You will have ${test.durationMinutes} minutes for ${test.questionCount} questions. Once started, the timer runs continuously and only one attempt is allowed.`,
    });
  }

  function requestCustomExam(form) {
    setPendingStart({
      type: 'custom',
      payload: form,
      busyKey: 'custom-launch',
      title: `Start ${form.topicLabel.trim()} — ${form.subtopicLabel.trim()}?`,
      message: `This will start a ${form.durationMinutes}-minute timed test with ${form.questionCount} questions at ${form.difficulty} difficulty.`,
    });
  }

  const activeId = pathname.startsWith('/dashboard/practice')
    ? 'practice'
    : pathname.startsWith('/dashboard/history')
    ? 'history'
    : 'overview';

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: 'dashboard', onClick: () => navigate('/dashboard') },
    { id: 'practice', label: 'Practice & Tests', icon: 'course', onClick: () => navigate('/dashboard/practice') },
    {
      id: 'history',
      label: 'Exam History',
      icon: 'history',
      badge: attempts.length || undefined,
      onClick: () => navigate('/dashboard/history'),
    },
  ];

  const topNotificationBell = (
    <NotificationBell
      notifications={notifications}
      unreadCount={unreadCount}
      onMarkRead={handleMarkNotificationsRead}
      onSelectNotification={handleSelectNotification}
    />
  );

  return (
    <AppShell
      sidebarItems={sidebarItems}
      activeSidebarId={activeId}
      headerAction={topNotificationBell}
    >
      <div className="mx-auto max-w-5xl">
        <Outlet
          context={{
            topics,
            tests,
            attempts,
            dailyThought,
            loading,
            error,
            setError,
            busyId,
            handleTestAction,
            requestCustomExam,
          }}
        />
      </div>

      <ConfirmDialog
        open={Boolean(pendingStart)}
        title={pendingStart?.title || ''}
        message={pendingStart?.message || ''}
        confirmLabel="Start Test"
        tone="warning"
        busy={Boolean(busyId)}
        onConfirm={executeConfirmedStart}
        onCancel={() => !busyId && setPendingStart(null)}
      />
    </AppShell>
  );
}
