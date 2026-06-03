/**
 * @module config/db
 * @description MongoDB connection manager using Mongoose.
 * Registers lifecycle event listeners and exposes a single connectDB function
 * consumed by the server entry-point.
 */

const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Connect to MongoDB using the provided URI.
 * @param {string} uri - MongoDB connection string
 * @returns {Promise<void>}
 */
const connectDB = async (uri) => {
  /* ── Lifecycle listeners ─────────────────────────────────────────── */
  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connected successfully');
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  /* ── Connect ─────────────────────────────────────────────────────── */
  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
  } catch (err) {
    logger.error(`MongoDB initial connection failed: ${err.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB };
