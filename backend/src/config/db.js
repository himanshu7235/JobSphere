const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const seedDatabase = require('../utils/autoSeed');

let memoryServer = null;
let isShuttingDown = false;
let isConnecting = false;

const startEmbeddedMongo = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const dbPath = path.join(__dirname, '../../data/local_mongo');
  fs.mkdirSync(dbPath, { recursive: true });

  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create({
      instance: {
        ip: '127.0.0.1',
        dbPath,
        dbName: 'jobsphere',
        storageEngine: 'wiredTiger',
      },
    });
  }

  const uri = memoryServer.getUri('jobsphere');
  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected (Embedded Persistent Dev DB): ${conn.connection.host}`);
  await seedDatabase({ clear: false });
  return conn;
};

const cleanup = async () => {
  isShuttingDown = true;
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect errors during shutdown
  }
  if (memoryServer) {
    try {
      await memoryServer.stop();
    } catch {
      // ignore stop errors during shutdown
    }
    memoryServer = null;
  }
};

process.once('SIGINT', async () => {
  await cleanup();
  process.exit(0);
});
process.once('SIGTERM', async () => {
  await cleanup();
  process.exit(0);
});
process.once('SIGUSR2', async () => {
  await cleanup();
  process.kill(process.pid, 'SIGUSR2');
});

const connectDB = async () => {
  if (isConnecting || isShuttingDown || mongoose.connection.readyState === 1) return;
  isConnecting = true;

  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jobsphere';
  try {
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    await seedDatabase({ clear: false });
  } catch (err) {
    console.warn(`Primary MongoDB unavailable (${err.message}).`);
    if (process.env.NODE_ENV !== 'production') {
      try {
        console.log('Starting embedded persistent MongoDB for local development...');
        await startEmbeddedMongo();
      } catch (embeddedErr) {
        console.error(`Embedded MongoDB failed: ${embeddedErr.message}`);
      }
    } else {
      console.error('Fatal: Could not connect to MongoDB in production.');
      process.exit(1);
    }
  } finally {
    isConnecting = false;
  }
};

module.exports = connectDB;
