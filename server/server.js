const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;


// =========================
// 🌐 MIDDLEWARE
// =========================

app.use(cors());

app.use(express.json({
  limit: '10mb' // for keystroke + paste data
}));

app.use(express.urlencoded({ extended: true }));


// =========================
// 🔗 ROUTES
// =========================

app.use('/api', routes);


// =========================
// 🧪 HEALTH CHECK ROUTE
// =========================

app.get('/', (req, res) => {
  res.send('Server is running 🚀');
});


// =========================
// ❌ 404 HANDLER
// =========================

app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});


// =========================
// ⚠️ GLOBAL ERROR HANDLER
// =========================

app.use((err, req, res, next) => {
  console.error('Error:', err.stack);

  res.status(500).json({
    error: 'Internal Server Error'
  });
});


// =========================
// 🚀 START SERVER
// =========================

async function startServer() {
  try {
    await db.connect();

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📡 API base: http://localhost:${PORT}/api`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();