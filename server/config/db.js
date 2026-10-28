// ---------------------------------------------------------------------------
// db.js
// Opens the MongoDB connection with Mongoose.
//  - Normal mode: uses MONGO_URI (Atlas) or the local fallback.
//  - USE_MEMORY_DB=true: starts a throw-away in-memory MongoDB so you can run
//    the whole project without installing anything (data resets on restart).
//  - Atlas "mongodb+srv://" strings need a DNS SRV lookup. Some PCs/routers
//    refuse that lookup (error "querySrv ECONNREFUSED"), so we retry once using
//    public DNS servers (Google and Cloudflare) before giving up.
// ---------------------------------------------------------------------------
import dns from 'dns';
import mongoose from 'mongoose';
import { config } from './env.js';

let memoryServer = null; // kept so we can stop it on shutdown / in tests

const connect = (uri) => mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

export const connectDB = async () => {
  let uri = config.mongoUri;

  if (config.useMemoryDb) {
    // Imported lazily: it is a devDependency and not needed in production.
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('heaven-apparel');
    console.log('Using in-memory MongoDB (data is lost when the server stops).');
    // The port is random on every start, so print the full string for MongoDB Compass
    console.log(`Compass connection string: ${uri}`);
  } else if (!config.mongoUriWasProvided) {
    console.warn(`MONGO_URI is empty, falling back to ${uri}`);
  }

  try {
    let conn;
    try {
      conn = await connect(uri);
    } catch (err) {
      // SRV lookup refused by the local DNS: retry once with public DNS servers
      const isSrvDnsError = uri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|ETIMEOUT/i.test(err.message);
      if (!isSrvDnsError) throw err;
      console.warn('Your DNS refused the Atlas lookup. Retrying with public DNS (8.8.8.8, 1.1.1.1)...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      conn = await connect(uri);
    }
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
