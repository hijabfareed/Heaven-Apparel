// ---------------------------------------------------------------------------
// authRoutes.js
// Mounted at /api/auth. Order matters: rate limit -> validate -> controller.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { signupRules, loginRules } from '../middleware/validators.js';

const router = Router();

router.post('/signup', authLimiter, signupRules, validate, signup);
router.post('/login', authLimiter, loginRules, validate, login);
router.get('/me', protect, getMe);

export default router;
