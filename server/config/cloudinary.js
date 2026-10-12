// ---------------------------------------------------------------------------
// cloudinary.js
// Configures the Cloudinary SDK from .env and offers `uploadBuffer`, which
// streams an in-memory file (from multer) to the cloud and returns its URL.
// Keys are never hard-coded: fill CLOUDINARY_* in server/.env.
// ---------------------------------------------------------------------------
import { v2 as cloudinary } from 'cloudinary';
import { config } from './env.js';
import { ApiError } from '../utils/apiResponse.js';

const { cloudName, apiKey, apiSecret } = config.cloudinary;
export const cloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (cloudinaryConfigured) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

// Upload one file buffer into the "heaven-apparel/products" folder
export const uploadBuffer = (buffer) => {
  if (!cloudinaryConfigured) {
    throw new ApiError(503, 'Image upload is not configured. Set CLOUDINARY_* values in server/.env.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'heaven-apparel/products', resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
};
