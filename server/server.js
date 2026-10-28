// ---------------------------------------------------------------------------
// server.js
// Entry point: connect to MongoDB first, then start listening for requests.
// Run with `npm run dev` (auto-restart) or `npm start`.
// ---------------------------------------------------------------------------
import app from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seed/seedRunner.js';
import { ensureSuperAdmin } from './utils/ensureSuperAdmin.js';

const start = async () => {
  try {
    await connectDB();

    // In-memory mode starts empty every time, so fill it automatically
    if (config.useMemoryDb) await seedDatabase();

    // Older databases have admins but no super admin: promote one so the Admins page is usable
    await ensureSuperAdmin();

    if (!process.env.JWT_SECRET) {
      console.warn('JWT_SECRET is empty: using an insecure development secret. Set it in server/.env.');
    }

    app.listen(config.port, () => {
      console.log(`Heaven Apparel API running on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error('Server failed to start:', err.message);
    process.exit(1);
  }
};

start();
