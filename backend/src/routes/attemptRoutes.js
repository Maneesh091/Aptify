import { Router } from 'express';
import {
  enrollInTest,
  getAttemptResult,
  getMyAttempts,
  saveAnswers,
  startAttempt,
  submitAttempt,
} from '../controllers/attemptController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/my', requireRole('student'), getMyAttempts);
router.post('/enroll/:testId', requireRole('student'), enrollInTest);
router.post('/:attemptId/start', requireRole('student'), startAttempt);
router.patch('/:attemptId/answers', requireRole('student'), saveAnswers);
router.post('/:attemptId/submit', requireRole('student'), submitAttempt);
router.get('/:attemptId/result', getAttemptResult);

export default router;

