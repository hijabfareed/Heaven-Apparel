// ---------------------------------------------------------------------------
// ensureSuperAdmin.js
// Databases created before Day 20 have admins but no "super admin" flag, which
// would lock everyone out of the new Admins page. On server start, if there is
// no super admin yet, promote one: the admin whose email is SEED_ADMIN_EMAIL,
// or else the oldest admin account. Does nothing when a super admin exists.
// ---------------------------------------------------------------------------
import User from '../models/User.js';
import { config } from '../config/env.js';

export const ensureSuperAdmin = async () => {
  if (await User.exists({ role: 'admin', isSuperAdmin: true })) return;

  const chosen =
    (await User.findOne({ role: 'admin', email: config.seedAdmin.email.toLowerCase() })) ||
    (await User.findOne({ role: 'admin' }).sort({ createdAt: 1 }));
  if (!chosen) return; // no admins at all yet (run `npm run seed`)

  chosen.isSuperAdmin = true;
  await chosen.save();
  console.log(`No super admin found: promoted ${chosen.email}`);
};
