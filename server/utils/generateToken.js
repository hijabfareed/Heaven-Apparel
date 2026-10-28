// ---------------------------------------------------------------------------
// generateToken.js
// Creates a signed JWT containing the user id and role. The client sends it
// back in the "Authorization: Bearer <token>" header on protected requests.
// ---------------------------------------------------------------------------
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
