import 'express-async-errors';
import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectDB } from './config/db';
import { seedSuperAdmin } from './data/seed';
import logger from './utils/logger';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await seedSuperAdmin();

  app.listen(PORT, () => {
    logger.info(`🚀 jobHuza API running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV}`);
  });
}

start().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
