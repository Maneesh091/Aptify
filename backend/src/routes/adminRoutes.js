import { Router } from 'express';
import {
  clearQuestionCache,
  getQuestionCache,
  getStudentsOverview,
  getTestEnrollments,
  warmQuestionCache,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/students', getStudentsOverview);
router.get('/tests/:testId/enrollments', getTestEnrollments);
router.get('/cache', getQuestionCache);
router.post('/cache/warm', warmQuestionCache);
router.delete('/cache', clearQuestionCache);

export default router;

