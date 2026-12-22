const app = require('./app');
const env = require('./config/env');
const db = require('./config/db');

const PORT = env.port;

async function startServer() {
  try {
    await db.testConnection();
    console.log(`Connected to PostgreSQL (${env.db.database}@${env.db.host}:${env.db.port})`);
  } catch (error) {
    console.error('Failed to connect to PostgreSQL:', error.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Frontend URL allowed: ${env.frontendUrl}`);
  });
}

startServer();
