// ---------------------------------------------------------------------------
// orderRoutes.js
// Mounted at /api/orders. All routes need a logged-in user. NOTE: "/mine" is
// declared before "/:id" so Express does not treat "mine" as an id.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { orderRules } from '../middleware/validators.js';

const router = Router();
router.use(protect);

router.post('/', orderRules, validate, createOrder);
router.get('/mine', getMyOrders);
router.get('/:id', getOrderById);

export default router;
