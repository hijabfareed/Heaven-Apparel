// ---------------------------------------------------------------------------
// server.js
// Entry point: connect to MongoDB first, then start listening for requests.
// Run with `npm run dev` (auto-restart) or `npm start`.
// ---------------------------------------------------------------------------
import app from './app.js';
import { config } from './config/env.js';
import { connectDB } from './config/db.js';

const start = async () => {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(`Heaven Apparel API running on http://localhost:${config.port}`);
    });
  } catch {
    process.exit(1); // connectDB already printed what to fix
  }
};

start();
