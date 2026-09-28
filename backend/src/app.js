const express = require('express');
const cors = require('cors');
const path = require('path');
const env = require('./config/env');

const app = express();

// Middleware
app.use(cors()); // Allow all origins for dev
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Basic health check
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', message: 'Cropvise Node.js API is running' });
});

// Import routes
app.use('/api/v1/auth', require('./routes/auth.routes'));
app.use('/api/v1/farmers', require('./routes/farmer.routes'));
app.use('/api/v1/weather', require('./routes/weather.routes'));
app.use('/api/v1/market', require('./routes/mandi.routes'));
app.use('/api/v1', require('./routes/api.routes')); // catch-all for fields, schemes, notifications, dashboard

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
