const { Pool, types } = require('pg');
const env = require('./env');

// Parse PostgreSQL NUMERIC (OID 1700) as JS float instead of string
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));
// Keep DATE (OID 1082) as YYYY-MM-DD string to avoid local timezone shifts
types.setTypeParser(1082, (val) => val);

const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

const query = (text, params) => pool.query(text, params);

const getClient = () => pool.connect();

const testConnection = async () => {
  const result = await pool.query('SELECT NOW() AS now');
  return result.rows[0];
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection
};
