// ---------------------------------------------------------------------------
// authController.js
//   POST /api/auth/signup           -> create a customer account, return user + token
//   POST /api/auth/login            -> verify credentials, return user + token
//   GET  /api/auth/me               -> current user (needs a valid token)
//   PUT  /api/auth/change-password  -> logged-in user changes their own password
//   POST /api/auth/forgot-password  -> admin asks for a reset link by email
//   POST /api/auth/reset-password   -> admin sets a new password using that link
// ---------------------------------------------------------------------------
import crypto from 'crypto';
import { config } from '../config/env.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, 'This email is already registered. Try with a different email.');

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

// PUT /api/auth/change-password   body: { currentPassword, newPassword }
// Needs the CURRENT password, so a stolen session alone cannot change it. All other
// sessions are signed out (passwordChangedAt); a fresh token for this one is returned.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new ApiError(400, 'Your current password is not correct');
  if (await user.comparePassword(newPassword)) throw new ApiError(400, 'Choose a password different from the current one');

  user.password = newPassword; // hashed by the model's pre-save hook
  await user.save();
  sendSuccess(res, { user, token: generateToken(user) }, 'Password changed');
});

// POST /api/auth/forgot-password   body: { email }
// ALWAYS answers the same way, whether or not the email exists, so nobody can use this to
// find out which addresses have an account. Customers get a link to the shop's reset page,
// admins get a link to the admin reset page.
export const forgotPassword = asyncHandler(async (req, res) => {
  const reply = 'If that email has an account, a reset link has been sent. It is valid for 30 minutes.';
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex'); // what goes in the email link
    // Only a hash is stored, so a database leak does not expose usable links
    user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const page = user.role === 'admin' ? '/admin/reset-password' : '/reset-password';
    const link = `${config.clientUrl}${page}/${rawToken}`;
    try {
      await sendPasswordResetEmail({ to: user.email, name: user.name, link });
    } catch (err) {
      console.error('Could not send the reset email:', err.message);
    }
  }
  sendSuccess(res, null, reply);
});

// POST /api/auth/reset-password   body: { token, password }
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() }, // not expired
  }).select('+resetPasswordToken +resetPasswordExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired. Request a new one.');

  user.password = req.body.password;
  user.resetPasswordToken = undefined; // single use
  user.resetPasswordExpires = undefined;
  await user.save();
  sendSuccess(res, null, 'Password updated. You can now sign in.');
});

// POST /api/auth/google   body: { credential }  (the ID token from Google Sign-In)
// Google checks the token and tells us who the person is. We only trust it when it was
// issued for OUR client ID and the Google email is verified. Existing customers with the
// same email are linked; new people get a customer account. Admins must use email + password.
export const googleLogin = asyncHandler(async (req, res) => {
  if (!config.googleClientId) throw new ApiError(503, 'Google sign-in is not set up yet');
  const { credential } = req.body;
  if (!credential) throw new ApiError(400, 'Missing Google sign-in token');

  const check = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
  if (!check.ok) throw new ApiError(401, 'Google sign-in failed. Please try again.');
  const info = await check.json();
  if (info.aud !== config.googleClientId || info.email_verified !== 'true' || !info.email) {
    throw new ApiError(401, 'Google sign-in failed. Please try again.');
  }

  const email = info.email.toLowerCase();
  let user = await User.findOne({ $or: [{ googleId: info.sub }, { email }] });

  if (user && user.role === 'admin') {
    throw new ApiError(403, 'This account already registered');
  }
  if (user && !user.googleId) {
    // first Google sign-in for an existing customer: link it (updateOne skips password checks)
    await User.updateOne({ _id: user._id }, { googleId: info.sub });
  }
  if (!user) {
    user = await User.create({
      name: (info.name || email.split('@')[0]).slice(0, 60),
      email,
      googleId: info.sub,
      role: 'user',
    });
  }

  sendSuccess(res, { user, token: generateToken(user) }, 'Logged in');
});
