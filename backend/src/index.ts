import express, { Express } from 'express';
import config, { validateConfig } from './config';
import { connectDB } from './config/database';
import { corsMiddleware, errorHandler } from './middleware/auth';
import authRoutes from './routes/auth';
import sessionRoutes from './routes/session';
import reportRoutes from './routes/report';

/**
 * Initialize Express application
 */
const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(corsMiddleware);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Request logging
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/session', sessionRoutes);
  app.use('/api/reports', reportRoutes);

  // 404 handler
  app.use((req, res) => {
    console.log(`[404] ${req.method} ${req.path}`);
    res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
  });

  // Error handling
  app.use(errorHandler);

  return app;
};

/**
 * Start the server
 */
const startServer = async (): Promise<void> => {
  try {
    // Validate configuration
    validateConfig();

    // Connect to database
    await connectDB();

    // Create and start app
    const app = createApp();
    const PORT = config.PORT;

    app.listen(PORT, () => {
      console.log(
        `🚀 Server running at http://localhost:${PORT}`
      );
      console.log(`Environment: ${config.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start server if this is the main module
if (require.main === module) {
  startServer();
}

export default createApp;
