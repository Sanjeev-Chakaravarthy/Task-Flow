/**
 * @module controllers/health
 * @description Health-check endpoint exposing server vitals.
 */

const mongoose = require('mongoose');

/**
 * @desc    Health check
 * @route   GET /api/v1/health
 * @access  Public
 */
const healthCheck = (_req, res) => {
  const mongoStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];

  return res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'Server is healthy',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(process.uptime())}s`,
      environment: process.env.NODE_ENV || 'development',
      memoryUsage: {
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      },
      mongoStatus: mongoStates[mongoose.connection.readyState] || 'unknown',
    },
  });
};

module.exports = { healthCheck };
