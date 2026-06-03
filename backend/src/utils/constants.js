/**
 * @module utils/constants
 * @description Application-wide constants for roles, task statuses, priorities,
 * HTTP status codes, and pagination defaults.
 */

/** @enum {string} User roles */
const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

/** @enum {string} Task lifecycle statuses */
const TASK_STATUS = Object.freeze({
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
});

/** @enum {string} Task priority levels */
const TASK_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

/** @enum {number} Standard HTTP status codes */
const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
});

/** @enum {number} Default pagination settings */
const PAGINATION_DEFAULTS = Object.freeze({
  page: 1,
  limit: 10,
  maxLimit: 100,
});

module.exports = {
  ROLES,
  TASK_STATUS,
  TASK_PRIORITY,
  HTTP_STATUS,
  PAGINATION_DEFAULTS,
};
