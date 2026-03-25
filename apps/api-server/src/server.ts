import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import sessionRoutes from './routes/sessionRoutes.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api/sessions', sessionRoutes);
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Vi-Notes API Server is running' });
});
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vi-notes';
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Failed to connect to MongoDB', err);
    });