const express = require('express');
const cors = require('cors');
const path = require('path');
const env = require('./config/env');
const db = require('./config/db');

const app = express();

// Middleware
app.use(
  cors({
    origin: env.frontendUrl || true,
    credentials: true
  })
);
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check (verifies PostgreSQL connectivity)
app.get('/api/v1/health', async (req, res) => {
  try {
    const result = await db.testConnection();
    res.json({
      status: 'ok',
      database: 'postgresql',
      timestamp: result.now,
      message: 'AA Farmer Node.js API is running with PostgreSQL'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'postgresql',
      message: error.message
    });
  }
});

// Routes
app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/farmers', require('./routes/farmer.routes'));
app.use('/api/v1/weather', require('./routes/weather.routes'));
app.use('/api/v1/market', require('./routes/mandi.routes'));
app.use('/api/v1/admin', require('./routes/admin.routes'));
app.use('/api/v1', require('./routes/api.routes'));

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
