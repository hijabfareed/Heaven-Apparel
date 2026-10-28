// ---------------------------------------------------------------------------
// cartRoutes.js
// Mounted at /api/cart. `router.use(protect)` makes EVERY route below require
// a logged-in user.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getCart, addItem, updateItem, removeItem, clearCart, mergeCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cartAddRules, cartUpdateRules } from '../middleware/validators.js';

const router = Router();
router.use(protect);

router.get('/', getCart);
router.post('/items', cartAddRules, validate, addItem);
router.put('/items/:itemId', cartUpdateRules, validate, updateItem);
router.delete('/items/:itemId', removeItem);
router.post('/merge', mergeCart);
router.delete('/', clearCart);

export default router;
