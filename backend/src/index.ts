import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import notesRoutes from './routes/notes';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// MongoDB connection with in-memory fallback
const connectDB = async () => {
  try {
    // Try connecting to a real local MongoDB instance first
    await mongoose.connect('mongodb://127.0.0.1:27017/vi-notes', { serverSelectionTimeoutMS: 2000 });
    console.log('Connected to local MongoDB');
  } catch (error) {
    console.log('Local MongoDB not found. Starting in-memory MongoDB for testing...');
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log('Connected to In-Memory MongoDB at', uri);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

connectDB().catch(console.error);
