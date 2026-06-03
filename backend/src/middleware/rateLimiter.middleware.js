/**
 * @module middleware/rateLimiter
 * @description Pre-configured rate limiters for different endpoint categories.
 * Each returns standardised ApiError-shaped JSON on limit exceeded.
 */

const rateLimit = require('express-rate-limit');
const { HTTP_STATUS } = require('../utils/constants');

/**
 * Build a rate limiter with a consistent error response format.
 * @param {number} windowMs   - Time window in milliseconds
 * @param {number} max        - Maximum requests per window
 * @param {string} [message]  - Error message
 * @returns {import('express-rate-limit').RateLimitRequestHandler}
 */
const createLimiter = (windowMs, max, message = 'Too many requests, please try again later') =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json({
        success: false,
        statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
        message,
        data: null,
      });
    },
  });

/** Global limiter — 1000 requests per 15 minutes */
const globalLimiter = createLimiter(15 * 60 * 1000, 1000);

/** Auth limiter — 200 requests per 15 minutes */
const authLimiter = createLimiter(
  15 * 60 * 1000,
  200,
  'Too many authentication attempts, please try again later',
);

/** API limiter — 500 requests per minute */
const apiLimiter = createLimiter(60 * 1000, 500);

module.exports = {
  globalLimiter,
  authLimiter,
  apiLimiter,
};
