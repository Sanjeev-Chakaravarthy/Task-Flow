/**
 * @module middleware/errorHandler
 * @description Centralised Express error-handling middleware.
 * Maps known error types (Mongoose, JWT, custom ApiError) to structured
 * JSON responses and suppresses stack traces in production.
 */

const logger = require('../utils/logger');
const { ApiError } = require('../utils/ApiError');
const { HTTP_STATUS } = require('../utils/constants');

/**
 * Convert a Mongoose ValidationError to a structured 422 response.
 * @param {import('mongoose').Error.ValidationError} err
 * @returns {{ statusCode: number, message: string, errors: Array }}
 */
const handleMongooseValidation = (err) => {
  const errors = Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
    value: e.value,
  }));
  return {
    statusCode: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    message: 'Validation failed',
    errors,
  };
};

/**
 * Convert a Mongoose CastError (bad ObjectId, etc.) to a 400 response.
 * @param {import('mongoose').Error.CastError} err
 * @returns {{ statusCode: number, message: string, errors: Array }}
 */
const handleCastError = (err) => ({
  statusCode: HTTP_STATUS.BAD_REQUEST,
  message: `Invalid value for ${err.path}: ${err.value}`,
  errors: [],
});

/**
 * Convert a MongoDB duplicate-key error to a 409 response.
 * @param {Object} err
 * @returns {{ statusCode: number, message: string, errors: Array }}
 */
const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'unknown';
  return {
    statusCode: HTTP_STATUS.CONFLICT,
    message: `Duplicate value for field '${field}'. Please use a different value.`,
    errors: [],
  };
};

/**
 * Convert a JWT error to a 401 response.
 * @param {import('jsonwebtoken').JsonWebTokenError} err
 * @returns {{ statusCode: number, message: string, errors: Array }}
 */
const handleJwtError = (err) => ({
  statusCode: HTTP_STATUS.UNAUTHORIZED,
  message: err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token',
  errors: [],
});

/**
 * Express error-handling middleware (must have 4 parameters).
 * @param {Error} err
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = 'Internal server error';
  let errors = [];

  /* ── Known operational errors ────────────────────────────────────── */
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === 'ValidationError' && err.errors) {
    // Mongoose validation error
    const mapped = handleMongooseValidation(err);
    statusCode = mapped.statusCode;
    message = mapped.message;
    errors = mapped.errors;
  } else if (err.name === 'CastError') {
    const mapped = handleCastError(err);
    statusCode = mapped.statusCode;
    message = mapped.message;
  } else if (err.code === 11000) {
    const mapped = handleDuplicateKey(err);
    statusCode = mapped.statusCode;
    message = mapped.message;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    const mapped = handleJwtError(err);
    statusCode = mapped.statusCode;
    message = mapped.message;
  }

  /* ── Logging ─────────────────────────────────────────────────────── */
  if (statusCode >= 500) {
    logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`, {
      stack: err.stack,
    });
  } else {
    logger.warn(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method}`);
  }

  /* ── Response ────────────────────────────────────────────────────── */
  const response = {
    success: false,
    statusCode,
    message,
    errors: errors.length > 0 ? errors : undefined,
  };

  /* In production, never leak stack traces or internal details */
  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
