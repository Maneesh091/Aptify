import express, { Router } from 'express';
import {
  getMe,
  login,
  logout,
  register,
  removeAvatar,
  requestRegisterOtp,
  uploadAvatar,
  verifyRegisterOtp,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register/request-otp', requestRegisterOtp);
router.post('/register/verify-otp', verifyRegisterOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getMe);
router.patch(
  '/avatar',
  requireAuth,
  express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '2mb' }),
  uploadAvatar
);
router.delete('/avatar', requireAuth, removeAvatar);
router.post('/logout', logout);

export default router;
