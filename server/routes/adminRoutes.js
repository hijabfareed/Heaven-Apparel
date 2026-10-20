// ---------------------------------------------------------------------------
// adminRoutes.js
// Mounted at /api/admin. Every route needs a valid token AND role "admin".
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getStats, getAdminOrders, getAdminOrder, updateOrderStatus } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { orderStatusRules } from '../middleware/validators.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrder);
router.put('/orders/:id/status', orderStatusRules, validate, updateOrderStatus);

export default router;
