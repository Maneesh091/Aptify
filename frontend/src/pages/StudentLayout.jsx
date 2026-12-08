import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../components/AppShell.jsx';
import { ConfirmDialog } from '../components/UiPrimitives.jsx';
import { api } from '../api/client.js';

// Shared student data loader + route-driven sidebar shell + start-test confirmation guard.
export default function StudentLayout() {
  const [topics, setTopics] = useState([]);
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [dailyThought, setDailyThought] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [pendingStart, setPendingStart] = useState(null);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  async function loadDashboard() {
    setLoading(true);
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    try {
      const [topicsRes, testsRes, attemptsRes, thoughtRes] = await Promise.all([
        api('/topics'),
        api('/tests'),
        api('/attempts/my'),
        api(`/thought-of-the-day?date=${localDate}`).catch(() => null),
      ]);
      setTopics(topicsRes.topics);
      setTests(testsRes.tests);
      setAttempts(attemptsRes.attempts);
      setDailyThought(thoughtRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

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

  function requestCustomExam(section, form) {
    setPendingStart({
      type: 'custom',
      payload: { section, ...form },
      busyKey: 'custom-launch',
      title: `Start custom ${form.topicLabel.trim()} test?`,
      message: `This will start a ${form.durationMinutes}-minute timed test with ${form.questionCount} questions at ${form.difficulty} difficulty.`,
    });
  }

  const activeId = pathname.startsWith('/dashboard/general')
    ? 'general'
    : pathname.startsWith('/dashboard/course')
    ? 'course'
    : pathname.startsWith('/dashboard/history')
    ? 'history'
    : 'overview';

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: 'dashboard', onClick: () => navigate('/dashboard') },
    { id: 'general', label: 'General Aptitude', icon: 'general', onClick: () => navigate('/dashboard/general') },
    { id: 'course', label: 'Course-Specific', icon: 'course', onClick: () => navigate('/dashboard/course') },
    {
      id: 'history',
      label: 'Exam History',
      icon: 'history',
      badge: attempts.length || undefined,
      onClick: () => navigate('/dashboard/history'),
    },
  ];

  return (
    <AppShell sidebarItems={sidebarItems} activeSidebarId={activeId}>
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
