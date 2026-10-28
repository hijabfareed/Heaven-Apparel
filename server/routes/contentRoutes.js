// ---------------------------------------------------------------------------
// contentRoutes.js  (mounted at /api/content)
// Anyone can READ the saved website content; only admins can change it.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getContent, saveContent, resetContent, uploadContentImage } from '../controllers/contentController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

router.get('/', getContent);
router.post('/upload', protect, adminOnly, uploadImage, uploadContentImage); // before /:key so "upload" is not read as a key
router.put('/:key', protect, adminOnly, saveContent);
router.delete('/:key', protect, adminOnly, resetContent);

export default router;
