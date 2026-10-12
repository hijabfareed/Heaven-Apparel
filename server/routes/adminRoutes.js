// ---------------------------------------------------------------------------
// adminRoutes.js
// Mounted at /api/admin. Every route needs a valid token AND role "admin".
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getStats } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/stats', getStats);

export default router;
