/**
 * @module utils/logger
 * @description Application-wide Winston logger.
 * - Console transport with colours for every environment.
 * - File transports for error-only and combined logs (production persistence).
 * - Log level driven by NODE_ENV: 'debug' in development, 'info' otherwise.
 */

const { createLogger, format, transports } = require('winston');
const path = require('path');

const { combine, timestamp, printf, colorize, errors } = format;

/** Custom log line format: `YYYY-MM-DD HH:mm:ss [LEVEL]: message` */
const logFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    logFormat,
  ),
  defaultMeta: { service: 'task-management-api' },
  transports: [
    /* Always log to console with colour */
    new transports.Console({
      format: combine(colorize(), logFormat),
    }),

    /* Persist error-level logs */
    new transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5_242_880, // 5 MB
      maxFiles: 5,
    }),

    /* Persist all logs */
    new transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5_242_880,
      maxFiles: 5,
    }),
  ],
  exitOnError: false,
});

module.exports = logger;
