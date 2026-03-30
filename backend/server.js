require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { connectDB, getConnectionStatus } = require('./config/database');

const authRoutes = require('./routes/auth');
const sessionRoutes = require('./routes/sessions');

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running!',
    database: getConnectionStatus(),
    timestamp: new Date().toISOString()
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Database Status: ${getConnectionStatus()}`);
});