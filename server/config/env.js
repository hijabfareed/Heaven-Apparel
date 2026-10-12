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

export const config = {
  port: Number(env.PORT) || 5000,
  nodeEnv: env.NODE_ENV || 'development',
  clientUrl: env.CLIENT_URL || 'http://localhost:5173',
  // Fallback requested in the brief: a local MongoDB when MONGO_URI is empty.
  mongoUri: env.MONGO_URI || 'mongodb://127.0.0.1:27017/heaven-apparel',
  mongoUriWasProvided: Boolean(env.MONGO_URI),
  useMemoryDb: env.USE_MEMORY_DB === 'true',
  // A dev-only default keeps the server bootable; production must set a real secret.
  jwtSecret: env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
  seedAdmin: {
    name: env.SEED_ADMIN_NAME || 'Heaven Admin',
    email: env.SEED_ADMIN_EMAIL || 'admin@heavenapparel.pk',
    password: env.SEED_ADMIN_PASSWORD || 'Admin@12345',
  },
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  },
};
