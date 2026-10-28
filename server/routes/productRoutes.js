// ---------------------------------------------------------------------------
// productRoutes.js
// Mounted at /api/products. Reads are public; writes need protect + adminOnly.
// For POST/PUT, multer (uploadImages) must run BEFORE validation because it is
// what fills req.body for multipart requests.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import {
  getProducts,
  getProduct,
  getRelatedProducts,
  getSuggestions,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { productCreateRules, productUpdateRules, reviewRules } from '../middleware/validators.js';
import { listReviews, createReview } from '../controllers/reviewController.js';

const router = Router();

router.get('/', getProducts);
// "suggestions" must be declared before "/:idOrSlug" or it would be read as a slug
router.get('/suggestions', getSuggestions);
router.get('/:idOrSlug/related', getRelatedProducts);
router.get('/:idOrSlug/reviews', listReviews);
router.post('/:idOrSlug/reviews', protect, reviewRules, validate, createReview);
router.get('/:idOrSlug', getProduct);

router.post('/', protect, adminOnly, uploadImages, productCreateRules, validate, createProduct);
router.put('/:id', protect, adminOnly, uploadImages, productUpdateRules, validate, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
