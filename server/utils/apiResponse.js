// ---------------------------------------------------------------------------
// apiResponse.js
// Small helpers so EVERY endpoint answers in the same shape:
//   { success: boolean, message: string, data: any }
// The frontend can then rely on one format for success and error handling.
// ---------------------------------------------------------------------------

// Send a successful JSON response.
export const sendSuccess = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

// A custom error carrying an HTTP status code. Throw it from any controller
// and the central error handler turns it into { success:false, message }.
export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

// Wraps an async controller so rejected promises reach the error handler
// without a try/catch in every function.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
