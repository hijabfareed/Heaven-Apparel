// ---------------------------------------------------------------------------
// categoryRoutes.js
// Mounted at /api/categories (public, read-only; admin CRUD is Day 20).
// ---------------------------------------------------------------------------
import { Router } from 'express';
import { getCategories, getCategoryBySlug } from '../controllers/categoryController.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

export default router;
