/**
 * @module config
 * @description Centralised configuration object sourced from environment variables.
 * Every module should import config values from here rather than reading
 * process.env directly, ensuring a single source of truth.
 */

const isProd = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
let corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
if (isProd && (corsOrigin.includes('localhost') || corsOrigin.includes('127.0.0.1'))) {
  corsOrigin = 'https://task-flow-zeta-five.vercel.app';
}

if (isProd && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI must be configured in production');
}

if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured');
}

const config = {
  /** @type {number} Server listening port */
  port: parseInt(process.env.PORT, 10) || 5000,

  /** @type {string} Current runtime environment */
  nodeEnv: process.env.NODE_ENV || 'development',

  /** @type {string} MongoDB connection string */
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskmanager',

  /** JWT configuration */
  jwt: {
    /** @type {string} Secret for signing access tokens */
    accessSecret: process.env.JWT_ACCESS_SECRET,

    /** @type {string} Secret for signing refresh tokens */
    refreshSecret: process.env.JWT_REFRESH_SECRET,

    /** @type {string} Access token lifetime */
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',

    /** @type {string} Refresh token lifetime */
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  /** CORS configuration */
  cors: {
    /** @type {string} Allowed origin(s) */
    origin: corsOrigin,
  },

  /** Rate-limiting configuration */
  rateLimit: {
    /** @type {number} Window duration in milliseconds */
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900_000,

    /** @type {number} Maximum requests per window */
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },
};

module.exports = config;
