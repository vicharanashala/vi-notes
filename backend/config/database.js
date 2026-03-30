const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongooseOptions = {
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
    };

    const mongodbUri = process.env.MONGODB_URI;

    if (!mongodbUri) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }

    await mongoose.connect(mongodbUri, mongooseOptions);

    mongoose.connection.on('connected', () => {
      console.log('✅ Mongoose connected to MongoDB Atlas/Compass');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  Mongoose disconnected from MongoDB');
    });

    process.on('SIGTERM', () => {
      mongoose.connection.close();
      console.log('MongoDB connection closed due to application termination');
    });

    return mongoose.connection;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error.message);
    process.exit(1); // Exit the process if connection fails
  }
};

const getConnectionStatus = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return states[state] || 'unknown';
};

module.exports = {
  connectDB,
  getConnectionStatus
};
