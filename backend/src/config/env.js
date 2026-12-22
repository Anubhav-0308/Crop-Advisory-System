require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT, 10) || 5000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'aa_farmer_db',
    user: process.env.DB_USER || 'website_user',
    password: process.env.DB_PASSWORD || ''
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-only-jwt-secret-set-in-env',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  weatherApiKey: process.env.WEATHER_API_KEY,
  mandiApiKey: process.env.DATA_GOV_API_KEY
};
