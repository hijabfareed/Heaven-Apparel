// ---------------------------------------------------------------------------
// adminRoutes.js
// Mounted at /api/admin. Every route needs a valid token AND role "admin".
// ---------------------------------------------------------------------------
import { Router } from 'express';
import {
  getStats, getAdminOrders, getAdminOrder, updateOrderStatus, refundOrder, getCustomers, deleteCustomer, listAdmins, createAdmin, removeAdmin, resetAdminPassword,
} from '../controllers/adminController.js';
import { deleteReview } from '../controllers/reviewController.js';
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
router.post('/orders/:id/refund', refundOrder); // card payments only, and only when paid

// Customers: accounts that shop (not admins) with their order totals
router.get('/customers', getCustomers);
router.delete('/customers/:id', deleteCustomer);

// Review moderation
router.delete('/reviews/:id', deleteReview);

// Admin accounts: only a super admin may list, create or remove admins
router.get('/admins', superAdminOnly, listAdmins);
router.post('/admins', superAdminOnly, authLimiter, signupRules, validate, createAdmin);
router.post('/admins/:id/reset-password', superAdminOnly, authLimiter, adminResetRules, validate, resetAdminPassword);
router.delete('/admins/:id', superAdminOnly, removeAdmin);

export default router;
