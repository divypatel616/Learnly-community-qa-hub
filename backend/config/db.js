const mongoose = require('mongoose');

const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI || '';
  
  // If URI points to localhost/default OR is empty, try connecting first
  // If that fails, fall back to in-memory MongoDB for development
  const isLocalUri = !configuredUri || configuredUri.includes('localhost') || configuredUri.includes('127.0.0.1');
  
  const tryConnect = async (uri, label) => {
    console.log(`🔄 Connecting to MongoDB (${label})...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB connected (${label}): ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
    return conn;
  };

  // If a real URI is configured (Atlas, remote server), use it directly
  if (configuredUri && !isLocalUri) {
    try {
      return await tryConnect(configuredUri, 'configured');
    } catch (error) {
      console.error(`❌ MongoDB connection failed: ${error.message}`);
      throw error;
    }
  }

  // For local development, try local MongoDB first, then fallback to in-memory
  if (configuredUri) {
    try {
      return await tryConnect(configuredUri, 'local');
    } catch (error) {
      console.log(`⚠️  Local MongoDB not available: ${error.message}`);
      console.log('🔄 Starting in-memory MongoDB for development...');
    }
  }

  // Fallback: use mongodb-memory-server
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const memUri = mongod.getUri();
    const conn = await tryConnect(memUri + 'learnly', 'in-memory');
    console.log('⚠️  Using in-memory database — data will NOT persist across restarts');
    return conn;
  } catch (memError) {
    console.error('❌ Failed to start in-memory MongoDB:', memError.message);
    console.log('\n💡 Options to fix:');
    console.log('   1. Install & start MongoDB locally: mongod');
    console.log('   2. Use MongoDB Atlas (free): https://cloud.mongodb.com');
    console.log('      Then set MONGODB_URI in backend/.env');
    throw memError;
  }
};

module.exports = connectDB;
