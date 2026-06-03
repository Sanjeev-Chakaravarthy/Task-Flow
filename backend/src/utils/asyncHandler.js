/**
 * @module utils/asyncHandler
 * @description Wraps async Express route handlers so rejected promises are
 * automatically forwarded to the centralized error-handling middleware.
 * Eliminates the need for try/catch blocks in every controller.
 *
 * @param {Function} fn - Async route handler (req, res, next) => Promise<void>
 * @returns {Function} Express middleware that catches promise rejections
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
