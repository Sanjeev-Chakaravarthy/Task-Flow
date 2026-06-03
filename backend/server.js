/**
 * @module server
 * @description Application entry-point.
 * Loads environment variables, connects to MongoDB, starts the HTTP server,
 * and registers process-level handlers for graceful shutdown and unhandled errors.
 */

/* Load .env before anything else */
require('dotenv').config();

const config = require('./src/config');
const { connectDB } = require('./src/config/db');
const app = require('./src/app');
const logger = require('./src/utils/logger');

let server;

/**
 * Boot sequence: connect to MongoDB → start Express.
 */
const start = async () => {
  try {
    await connectDB(config.mongoUri);

    server = app.listen(config.port, () => {
      logger.info(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
      logger.info(`API docs available at http://localhost:${config.port}/api-docs`);
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

/* ── Graceful shutdown ─────────────────────────────────────────────── */
const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');

      try {
        const mongoose = require('mongoose');
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
      } catch (err) {
        logger.error(`Error closing MongoDB connection: ${err.message}`);
      }

      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

/* ── Global error safety nets ──────────────────────────────────────── */
process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION — shutting down', { error: reason });
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION — shutting down', { error: err.message, stack: err.stack });
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

/* Kick off */
start();
