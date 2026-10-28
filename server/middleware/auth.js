// ---------------------------------------------------------------------------
// auth.js (middleware)
//   protect   -> request must carry a valid JWT; attaches req.user
//   adminOnly -> must run AFTER protect; only role "admin" may continue
//   superAdminOnly -> must run AFTER protect; only admins with isSuperAdmin may continue
//   optionalAuth -> attaches req.user if a valid token exists, never blocks
// Usage in a route:  router.post('/', protect, adminOnly, createProduct)
// ---------------------------------------------------------------------------
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/apiResponse.js';

// Reads "Authorization: Bearer xxx" and returns the user document (or null)
const userFromRequest = async (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const decoded = jwt.verify(header.slice(7), config.jwtSecret); // throws if invalid/expired
  const user = await User.findById(decoded.id);
  // A token issued before the password was last changed is no longer valid (decoded.iat is in seconds)
  if (user?.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > decoded.iat) return null;
  return user;
};

export const protect = asyncHandler(async (req, res, next) => {
  const user = await userFromRequest(req);
  if (!user) throw new ApiError(401, 'Not authorised, please log in');
  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    req.user = await userFromRequest(req);
  } catch {
    req.user = null; // a bad token just means "guest" here
  }
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') throw new ApiError(403, 'Admin access only');
  next();
};

export const superAdminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin' || !req.user.isSuperAdmin) throw new ApiError(403, 'Super admin access only');
  next();
};
