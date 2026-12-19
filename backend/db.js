const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
dns.setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');

// Mongoose connection options tuned for production.
const MONGOOSE_OPTIONS = {
  dbName: process.env.DB_NAME || 'dwellgb_backend',
  family: 4,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  maxPoolSize: 10,
  minPoolSize: 1,
  retryWrites: true,
  w: 'majority',
};


async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in backend/.env');
  }

  const safeHost = uri.replace(/\/\/[^@]+@/, '//***:***@').split('?')[0];
  console.log(`[db] connecting to ${safeHost} ...`);
  console.log(`[db] target database: ${MONGOOSE_OPTIONS.dbName}`);

  
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const connection = await mongoose.connect(uri, MONGOOSE_OPTIONS);

      // Verify the connection is actually usable.
      await connection.connection.db.admin().ping();

      console.log(`[db] connected: ${connection.connection.host}`);
      console.log(`[db] database: ${connection.connection.name}`);
      return connection;
    } catch (err) {
      lastError = err;
      console.error(`[db] attempt ${attempt}/3 failed: ${err.message}`);
      if (attempt < 3) {
        // Wait a bit before retrying (1s, then 2s).
        await new Promise((r) => setTimeout(r, attempt * 1000));
      }
    }
  }

  throw lastError;
}

/**
 * Gracefully closes the MongoDB connection.
 */
async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('[db] disconnected');
  } catch (err) {
    console.error('[db] disconnect error:', err.message);
  }
}

// ---- Connection lifecycle logging (production visibility) ----

mongoose.connection.on('connected', () => {
  console.log('[db] mongoose connected');
});

mongoose.connection.on('reconnected', () => {
  console.log('[db] mongoose reconnected');
});

mongoose.connection.on('disconnected', () => {
  console.warn('[db] mongoose disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('[db] mongoose error:', err.message);
});

module.exports = { connectDB, disconnectDB };