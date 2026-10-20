// ---------------------------------------------------------------------------
// adminRoutes.js
// Mounted at /api/admin. Every route needs a valid token AND role "admin".
// ---------------------------------------------------------------------------
import { Router } from 'express';
import {
  getStats, getAdminOrders, getAdminOrder, updateOrderStatus, listAdmins, createAdmin, removeAdmin, resetAdminPassword,
} from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { orderStatusRules, signupRules, adminResetRules } from '../middleware/validators.js';
import { protect, adminOnly, superAdminOnly } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrder);
router.put('/orders/:id/status', orderStatusRules, validate, updateOrderStatus);

// Admin accounts: only a super admin may list, create or remove admins
router.get('/admins', superAdminOnly, listAdmins);
router.post('/admins', superAdminOnly, authLimiter, signupRules, validate, createAdmin);
router.post('/admins/:id/reset-password', superAdminOnly, authLimiter, adminResetRules, validate, resetAdminPassword);
router.delete('/admins/:id', superAdminOnly, removeAdmin);

export default router;
