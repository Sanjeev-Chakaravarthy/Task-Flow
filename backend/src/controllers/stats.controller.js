/**
 * @module controllers/stats
 * @description Exposes API telemetry metrics for monitoring.
 */

const mongoose = require('mongoose');
const os = require('os');
const { metrics } = require('../middleware/metrics.middleware');

/**
 * @desc    Get API Telemetry Metrics
 * @route   GET /api/v1/stats
 * @access  Public
 */
const getApiMetrics = (_req, res) => {
  const avgResponseTime = metrics.totalRequests > 0
    ? (metrics.responseTimeSum / metrics.totalRequests).toFixed(2)
    : 0;

  const mongoStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = mongoStates[mongoose.connection.readyState] || 'unknown';

  return res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'Telemetry metrics retrieved successfully',
    data: {
      uptime: `${Math.floor(process.uptime())}s`,
      timestamp: new Date().toISOString(),
      requests: {
        total: metrics.totalRequests,
        success: metrics.successRequests,
        error: metrics.errorRequests,
        active: metrics.activeRequests,
        averageLatencyMs: parseFloat(avgResponseTime),
      },
      methods: metrics.methods,
      statusCodes: metrics.statusCodes,
      system: {
        platform: process.platform,
        arch: process.arch,
        cpuCores: os.cpus().length,
        freeMemory: `${Math.round(os.freemem() / 1024 / 1024)}MB`,
        totalMemory: `${Math.round(os.totalmem() / 1024 / 1024)}MB`,
        memoryUsage: {
          rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
          heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        },
      },
      database: {
        status: dbStatus,
      },
    },
  });
};

module.exports = {
  getApiMetrics,
};
