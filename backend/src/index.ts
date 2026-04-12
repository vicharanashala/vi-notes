import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';
import { globalLimiter } from './middleware/rateLimiter';
import { errorHandler, notFound } from './middleware/errorMiddleware';
import authRoutes from './routes/authRoutes';
import sessionRoutes from './routes/sessionRoutes';
import analysisRoutes from './routes/analysisRoutes';

const app = express();

// Security
app.use(helmet());
app.use(cors({ origin: env.NODE_ENV === 'production' ? false : '*', credentials: true }));
app.use(globalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' })); // sessions can have large keystroke arrays
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'vi-notes-backend' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/analysis', analysisRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start
const start = async () => {
  await connectDB();
  app.listen(parseInt(env.PORT), () => {
    logger.info(`🚀 Vi-Notes backend running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
};

start();

export default app;
