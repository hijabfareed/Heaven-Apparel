// ---------------------------------------------------------------------------
// authRoutes.js
// Mounted at /api/auth. Order matters: rate limit -> validate -> controller.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { signup, login, getMe, changePassword, forgotPassword, resetPassword, googleLogin } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import {
  signupRules, loginRules, changePasswordRules, forgotPasswordRules, resetPasswordRules,
} from '../middleware/validators.js';

const router = Router();

router.post('/signup', authLimiter, signupRules, validate, signup);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/google', authLimiter, googleLogin);
router.get('/me', protect, getMe);
router.put('/change-password', protect, authLimiter, changePasswordRules, validate, changePassword);
router.post('/forgot-password', authLimiter, forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordRules, validate, resetPassword);

export default router;
