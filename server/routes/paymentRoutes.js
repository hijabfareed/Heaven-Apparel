// ---------------------------------------------------------------------------
// paymentRoutes.js
// Mounted at /api/payments. The Stripe webhook and the Easypaisa callback are
// called by the gateways (no login); everything else needs the customer's login.
// The raw body parsers for these routes are set in app.js.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import express from 'express';
import {
  getPaymentMethods, stripeWebhook, verifyStripePayment, retryPayment, cancelPayment, initiateEasypaisa, easypaisaCallback,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/methods', getPaymentMethods);
router.post('/stripe/webhook', stripeWebhook); // raw body: see app.js
router.post('/easypaisa/callback', express.urlencoded({ extended: false }), easypaisaCallback);

router.post('/stripe/verify/:id', protect, verifyStripePayment);
router.post('/easypaisa/:id/initiate', protect, initiateEasypaisa);
router.post('/:id/retry', protect, retryPayment);
router.post('/:id/cancel', protect, cancelPayment);

export default router;
