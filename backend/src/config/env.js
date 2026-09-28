require('dotenv').config();

module.exports = {
  port: process.env.PORT || 8000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  weatherApiKey: process.env.WEATHER_API_KEY,
  mandiApiKey: process.env.DATA_GOV_API_KEY
};
