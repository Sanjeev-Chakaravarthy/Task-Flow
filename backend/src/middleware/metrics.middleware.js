/**
 * @module middleware/metrics
 * @description Capture API telemetry in-memory for the /stats metrics endpoint.
 */

const metrics = {
  totalRequests: 0,
  successRequests: 0,
  errorRequests: 0,
  methods: {
    GET: 0,
    POST: 0,
    PUT: 0,
    DELETE: 0,
  },
  statusCodes: {},
  responseTimeSum: 0,
  activeRequests: 0,
};

const metricsMiddleware = (req, res, next) => {
  metrics.totalRequests++;
  metrics.activeRequests++;
  metrics.methods[req.method] = (metrics.methods[req.method] || 0) + 1;

  const start = process.hrtime();

  res.on('finish', () => {
    metrics.activeRequests = Math.max(0, metrics.activeRequests - 1);
    
    const statusCode = res.statusCode;
    metrics.statusCodes[statusCode] = (metrics.statusCodes[statusCode] || 0) + 1;

    if (statusCode >= 200 && statusCode < 400) {
      metrics.successRequests++;
    } else {
      metrics.errorRequests++;
    }

    // Calculate response time in ms
    const diff = process.hrtime(start);
    const timeMs = diff[0] * 1e3 + diff[1] * 1e-6;
    metrics.responseTimeSum += timeMs;
  });

  next();
};

module.exports = {
  metrics,
  metricsMiddleware,
};
