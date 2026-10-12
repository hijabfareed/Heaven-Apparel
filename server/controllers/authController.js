// ---------------------------------------------------------------------------
// authController.js
//   POST /api/auth/signup  -> create a customer account, return user + token
//   POST /api/auth/login   -> verify credentials, return user + token
//   GET  /api/auth/me      -> current user (needs a valid token)
// ---------------------------------------------------------------------------
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  // role is NOT read from the body: nobody can sign up as admin
  const user = await User.create({ name, email, password, role: 'user' });
  sendSuccess(res, { user, token: generateToken(user) }, 'Account created', 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password has select:false so we explicitly ask for it here
  const user = await User.findOne({ email }).select('+password');
  // Same message for "no user" and "wrong password" so attackers cannot probe emails
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  sendSuccess(res, { user, token: generateToken(user) }, 'Logged in');
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { user: req.user });
});
