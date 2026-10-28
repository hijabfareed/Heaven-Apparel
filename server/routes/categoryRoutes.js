// ---------------------------------------------------------------------------
// categoryRoutes.js
// Mounted at /api/categories. Reads are public; create / update / delete need
// protect + adminOnly. multer (uploadImage) runs BEFORE validation because it
// is what fills req.body for multipart requests.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { categoryCreateRules, categoryUpdateRules } from '../middleware/validators.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

router.post('/', protect, adminOnly, uploadImage, categoryCreateRules, validate, createCategory);
router.put('/:id', protect, adminOnly, uploadImage, categoryUpdateRules, validate, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
