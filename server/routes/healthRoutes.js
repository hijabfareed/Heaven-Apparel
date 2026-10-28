// ---------------------------------------------------------------------------
// healthRoutes.js
// GET /api/health: used by the frontend and by uptime monitors to confirm the
// API is running and the database connection is open.
// ---------------------------------------------------------------------------
import { Router } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/', (req, res) => {
  // readyState 1 means "connected"
  const dbConnected = mongoose.connection.readyState === 1;
  sendSuccess(
    res,
    { status: 'ok', db: dbConnected ? 'connected' : 'disconnected', uptime: Math.round(process.uptime()) },
    'Heaven Apparel API is running'
  );
});

export default router;
