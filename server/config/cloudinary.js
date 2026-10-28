// ---------------------------------------------------------------------------
// cloudinary.js
// Configures the Cloudinary SDK from .env and offers `uploadBuffer`, which
// streams an in-memory file (from multer) to the cloud and returns its URL.
// Keys are never hard-coded: fill CLOUDINARY_* in server/.env.
//
// DEVELOPMENT FALLBACK: when no Cloudinary keys are set and the server runs in
// development mode, the file is saved into client/public/assets/uploads instead
// and its URL is /assets/uploads/<name>, so the admin upload buttons work on a
// laptop without any account. A live (production) server still needs Cloudinary.
// ---------------------------------------------------------------------------
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { config } from './env.js';
import { ApiError } from '../utils/apiResponse.js';

const { cloudName, apiKey, apiSecret } = config.cloudinary;
export const cloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (cloudinaryConfigured) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

// Only the development server may save uploads on its own disk
export const localUploadsEnabled = config.nodeEnv === 'development';
const LOCAL_UPLOAD_DIR = path.resolve(import.meta.dirname, '..', '..', 'client', 'public', 'assets', 'uploads');

// Pick the file extension from the first bytes of the image (multer already allowed images only)
const extensionFor = (buffer) => {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'png';
  if (buffer[0] === 0x47 && buffer[1] === 0x49) return 'gif';
  if (buffer.slice(8, 12).toString() === 'WEBP') return 'webp';
  return 'jpg';
};

// Save one image into client/public/assets/uploads and return the same shape Cloudinary does
export const saveLocally = async (buffer, folder = 'products') => {
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const name = `${folder.split('/').pop()}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${extensionFor(buffer)}`;
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, name), buffer);
  return { secure_url: `/assets/uploads/${name}`, localFile: path.join(LOCAL_UPLOAD_DIR, name) };
};

// Upload one file buffer into a Cloudinary folder (products by default)
export const uploadBuffer = (buffer, folder = 'heaven-apparel/products') => {
  if (!cloudinaryConfigured) {
    if (localUploadsEnabled) return saveLocally(buffer, folder);
    throw new ApiError(503, 'Image upload is not configured. Set CLOUDINARY_* values in server/.env.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
};
