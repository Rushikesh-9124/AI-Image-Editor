require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./utils/database');
const { startCleanupJob } = require('./utils/cleanup');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 8001;

async function start() {
  try {
    await connectDB();
    logger.info('✅ MongoDB connected');

    startCleanupJob();
    logger.info('✅ Cleanup job scheduled');

    app.listen(PORT, () => {
      logger.info(`✅ Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('❌ Server startup failed:', err);
    process.exit(1);
  }
}

start();
