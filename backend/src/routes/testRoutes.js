import { Router } from 'express';
import {
  createOnDemandExam,
  createTest,
  createTopic,
  deleteTest,
  deleteTopic,
  getDailyThought,
  listStudentNotifications,
  listTests,
  listTopics,
  markNotificationsRead,
  togglePublishTest,
} from '../controllers/testController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/thought-of-the-day', getDailyThought);
router.get('/notifications', listStudentNotifications);
router.patch('/notifications/read', markNotificationsRead);
router.get('/topics', listTopics);
router.post('/topics', requireRole('admin'), createTopic);
router.delete('/topics/:id', requireRole('admin'), deleteTopic);

router.get('/tests', listTests);
router.post('/tests', requireRole('admin'), createTest);
router.post('/tests/course-exam', requireRole('student'), createOnDemandExam);
router.patch('/tests/:id/publish', requireRole('admin'), togglePublishTest);
router.delete('/tests/:id', requireRole('admin'), deleteTest);

export default router;

