const dotenv = require('dotenv');
const mongoose = require('mongoose');
const seedDatabase = require('./autoSeed');

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jobsphere');
    console.log('Connected to MongoDB');
    await seedDatabase({ clear: true });
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

run();
