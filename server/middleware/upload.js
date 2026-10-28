// ---------------------------------------------------------------------------
// upload.js
// multer reads multipart/form-data (file uploads). We keep files in memory
// (not on disk) and forward them to Cloudinary in the controller.
// Only images up to 5 MB, max 6 per request.
// ---------------------------------------------------------------------------
import multer from 'multer';
import { ApiError } from '../utils/apiResponse.js';

// Shared rules: memory storage, images only, max 5 MB
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    return cb(new ApiError(400, 'Only image files are allowed'));
  },
});

export const uploadImages = imageUpload.array('images', 6); // products: form field "images" (up to 6)
export const uploadImage = imageUpload.single('image'); // categories: form field "image" (one file)
