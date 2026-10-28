// ---------------------------------------------------------------------------
// rateLimiters.js
// Brute-force protection. Auth routes allow a limited number of attempts per
// IP in a time window; after that the server answers 429 Too Many Requests.
// ---------------------------------------------------------------------------
import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.AUTH_RATE_LIMIT) || 30, // max requests per IP per window (tests raise it)
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      message: 'Too many attempts. Please try again in 15 minutes.',
      data: null,
    }),
});

// A gentler limiter for the whole API
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({ success: false, message: 'Too many requests, slow down.', data: null }),
});
