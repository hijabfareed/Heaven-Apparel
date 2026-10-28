// ---------------------------------------------------------------------------
// seed.js
// CLI entry for `npm run seed`: connect, seed, disconnect.
// NOTE: with USE_MEMORY_DB=true this would seed a throw-away database, so it
// refuses; in that mode the server seeds automatically on start instead.
// ---------------------------------------------------------------------------
import { config } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedRunner.js';

const run = async () => {
  if (config.useMemoryDb) {
    console.log('USE_MEMORY_DB=true: the in-memory database is seeded automatically when the server starts.');
    return;
  }
  await connectDB();
  await seedDatabase();
  await disconnectDB();
};

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  });
