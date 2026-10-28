// ---------------------------------------------------------------------------
// wishlistRoutes.js
// Mounted at /api/wishlist. `router.use(protect)` makes EVERY route require a logged-in user.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getWishlist, addItem, removeItem, mergeWishlist } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { wishlistAddRules, wishlistMergeRules } from '../middleware/validators.js';

const router = Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/items', wishlistAddRules, validate, addItem);
router.delete('/items/:productId', removeItem);
router.post('/merge', wishlistMergeRules, validate, mergeWishlist);

export default router;
