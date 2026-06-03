/**
 * @module utils/ApiError
 * @description Custom error class hierarchy for consistent, typed API error handling.
 * All operational errors should use one of these classes so the centralized
 * error handler can format them predictably.
 */

const { HTTP_STATUS } = require('./constants');

/**
 * Base API error class.
 * Marks errors as "operational" so the global handler can distinguish them
 * from unexpected programming errors.
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message    - Human-readable error message
   * @param {Array}  errors     - Optional array of granular error details
   * @param {boolean} isOperational - Whether this is a known operational error
   */
  constructor(statusCode, message, errors = [], isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** Resource not found — 404 */
class NotFoundError extends ApiError {
  /**
   * @param {string} [message='Resource not found']
   */
  constructor(message = 'Resource not found') {
    super(HTTP_STATUS.NOT_FOUND, message);
  }
}

/** Authentication failure — 401 */
class UnauthorizedError extends ApiError {
  /**
   * @param {string} [message='Unauthorized']
   */
  constructor(message = 'Unauthorized') {
    super(HTTP_STATUS.UNAUTHORIZED, message);
  }
}

/** Insufficient permissions — 403 */
class ForbiddenError extends ApiError {
  /**
   * @param {string} [message='Forbidden']
   */
  constructor(message = 'Forbidden') {
    super(HTTP_STATUS.FORBIDDEN, message);
  }
}

/** Request validation failure — 422 */
class ValidationError extends ApiError {
  /**
   * @param {string} [message='Validation failed']
   * @param {Array}  [errors=[]] - Field-level validation details
   */
  constructor(message = 'Validation failed', errors = []) {
    super(HTTP_STATUS.UNPROCESSABLE_ENTITY, message, errors);
  }
}

/** Duplicate / conflict — 409 */
class ConflictError extends ApiError {
  /**
   * @param {string} [message='Resource already exists']
   */
  constructor(message = 'Resource already exists') {
    super(HTTP_STATUS.CONFLICT, message);
  }
}

/** Malformed request — 400 */
class BadRequestError extends ApiError {
  /**
   * @param {string} [message='Bad request']
   */
  constructor(message = 'Bad request') {
    super(HTTP_STATUS.BAD_REQUEST, message);
  }
}

module.exports = {
  ApiError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
  ConflictError,
  BadRequestError,
};
