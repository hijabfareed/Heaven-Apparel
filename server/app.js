// ---------------------------------------------------------------------------
// app.js
// Builds the Express application (middleware + routes) WITHOUT starting it.
// server.js starts it; the test script imports it directly.
// ---------------------------------------------------------------------------
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

const app = express();

// Behind a hosting proxy (Railway), the client IP is in X-Forwarded-For. Trust only the configured hops,
// so each visitor gets their own rate-limit bucket instead of sharing the proxy's.
if (config.trustProxy) app.set('trust proxy', config.trustProxy);

// Security headers (XSS protection, no sniffing, etc.)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
// Only our frontend origin may call the API from a browser
app.use(cors({ origin: config.clientUrl, credentials: true }));
// Stripe signs the EXACT bytes it sends, so the webhook must receive the raw body (not parsed JSON).
// This must come before express.json() below.
app.use('/api/payments/stripe/webhook', express.raw({ type: '*/*', limit: '1mb' }));
// Parse JSON bodies (limit stops huge payloads)
app.use(express.json({ limit: '1mb' }));
if (config.nodeEnv !== 'test') app.use(morgan('dev'));

// ---- Routes ----
app.use('/api', apiLimiter); // gentle global rate limit on every API route
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/payments', paymentRoutes);

// ---- Fallbacks (must be LAST) ----
app.use(notFound);
app.use(errorHandler);

export default app;
