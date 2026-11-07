// ---------------------------------------------------------------------------
// env.js
// Loads server/.env once and exports a config object. Every other file
// imports `config` from here instead of touching process.env directly.
// ---------------------------------------------------------------------------
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Always read server/.env, no matter which folder the command was run from.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const env = process.env;
const nodeEnv = env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

export const config = {
  port: Number(env.PORT) || 5000,
  nodeEnv,
  // Number of reverse-proxy hops in front of the app (Railway: 1). Rate limits use the client IP.
  trustProxy: Number(env.TRUST_PROXY) || (isProduction ? 1 : 0),
  clientUrl: env.CLIENT_URL || 'http://localhost:5173',
  // OAuth client ID from Google Cloud (used to check Google sign-in tokens). Empty = Google sign-in off.
  googleClientId: env.GOOGLE_CLIENT_ID || '',
  // Fallback requested in the brief: a local MongoDB when MONGO_URI is empty.
  mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/heaven-apparel',
  mongoUriWasProvided: Boolean(env.MONGO_URI),
  useMemoryDb: env.USE_MEMORY_DB === 'true',
  // Development and tests use a fixed secret; production must set JWT_SECRET (checked below).
  jwtSecret: env.JWT_SECRET || (isProduction ? '' : 'dev-only-secret-change-me'),
  jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
  seedAdmin: {
    name: env.SEED_ADMIN_NAME || 'Heaven Admin',
    email: env.SEED_ADMIN_EMAIL || 'admin@heavenapparel.pk',
    // The fixed password is for development and tests only; the seed refuses to use it in production.
    password: env.SEED_ADMIN_PASSWORD || (isProduction ? '' : 'Admin@12345'),
  },
  // Outgoing email (password reset links). Leave SMTP_HOST empty to print the link in the server console instead.
  smtp: {
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT) || 587,
    secure: env.SMTP_SECURE === 'true', // true for port 465
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.MAIL_FROM || 'Heaven Apparel <no-reply@heavenapparel.pk>',
  },
  // Resend sends email over HTTPS, so it works on hosts that block SMTP ports
  resendApiKey: env.RESEND_API_KEY,
  // Online payments. A gateway is offered only when its credentials are present (see services/payments).
  stripe: {
    secretKey: env.STRIPE_SECRET_KEY || '',
    webhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
    // Currency sent to Stripe Checkout. Prices are stored in PKR; a non-PKR currency needs STRIPE_PKR_PER_UNIT.
    currency: (env.STRIPE_CURRENCY || 'usd').toLowerCase(),
    // PKR per 1 unit of STRIPE_CURRENCY (e.g. 280 when 1 USD = 280 PKR)
    pkrPerUnit: Number(env.STRIPE_PKR_PER_UNIT) || 0,
  },
  easypaisa: {
    enabled: env.EASYPAISA_ENABLED === 'true',
    storeId: env.EASYPAISA_STORE_ID || '',
    hashKey: env.EASYPAISA_HASH_KEY || '',
    checkoutUrl: env.EASYPAISA_CHECKOUT_URL || '',
    statusUrl: env.EASYPAISA_STATUS_URL || '',
  },
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  },
};

// Refuse to start in production with a weak or missing signing secret: anyone who knows it can forge logins.
if (isProduction && config.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
}
