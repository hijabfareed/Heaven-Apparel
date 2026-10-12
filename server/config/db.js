// ---------------------------------------------------------------------------
// db.js
// Opens the MongoDB connection with Mongoose.
//  - Normal mode: uses MONGO_URI (Atlas) or the local fallback.
//  - USE_MEMORY_DB=true: starts a throw-away in-memory MongoDB so you can run
//    the whole project without installing anything (data resets on restart).
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import { config } from './env.js';

let memoryServer = null; // kept so we can stop it on shutdown / in tests

export const connectDB = async () => {
  let uri = config.mongoUri;

  if (config.useMemoryDb) {
    // Imported lazily: it is a devDependency and not needed in production.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('heaven-apparel');
    console.log('Using in-memory MongoDB (data is lost when the server stops).');
  } else if (!config.mongoUriWasProvided) {
    console.warn(`MONGO_URI is empty, falling back to ${uri}`);
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error('Fix MONGO_URI in server/.env, start a local MongoDB, or set USE_MEMORY_DB=true.');
    throw err;
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
};
