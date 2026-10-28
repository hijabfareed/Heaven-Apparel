// ---------------------------------------------------------------------------
// errorHandler.js
// notFound: catches requests that matched no route.
// errorHandler: ONE place that converts every thrown error (our ApiError,
// Mongoose validation/cast/duplicate errors, JWT errors, Multer errors) into
// the standard { success:false, message, data } response.
// ---------------------------------------------------------------------------
import { config } from '../config/env.js';

export const notFound = (req, res) =>
  res
    .status(404)
    .json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}`, data: null });

// Express recognises an error handler by its 4 parameters, so `next` must stay.
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  let data = err.data || null;

  if (err.name === 'ValidationError') {
    // Mongoose schema validation failed
    status = 400;
    data = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = 'Validation failed';
  } else if (err.name === 'CastError') {
    // e.g. an invalid ObjectId in the URL
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    // Unique index violation (duplicate email, slug ...)
    status = 409;
    message = `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Invalid or expired token, please log in again';
  } else if (err.name === 'MulterError') {
    status = 400;
  }

  // Only unexpected crashes are printed; deliberate ApiErrors (they carry .status) are not noise
  if (status >= 500 && !err.status) console.error(err);
  res.status(status).json({
    success: false,
    message: status >= 500 && config.nodeEnv === 'production' ? 'Server error' : message,
    data,
  });
};
