/**
 * @module middleware/auditLog
 * @description Factory middleware that writes an audit-log entry after the
 * response is sent. The write is fire-and-forget so it never delays the
 * client response.
 */

const AuditLog = require('../models/AuditLog.model');
const logger = require('../utils/logger');

/**
 * Create audit-logging middleware for a specific action/entity pair.
 *
 * @param {string} action - One of CREATE, UPDATE, DELETE, LOGIN, LOGOUT, REGISTER
 * @param {string} entity - Domain entity name (e.g. 'Task', 'User')
 * @returns {import('express').RequestHandler}
 */
const auditLog = (action, entity) => {
  return (req, res, next) => {
    /* Hook into the 'finish' event so the log is created *after* the
       response has been fully sent to the client. */
    res.on('finish', () => {
      /* Only log successful mutations (2xx) */
      if (res.statusCode < 200 || res.statusCode >= 300) return;

      const logEntry = {
        action,
        entity,
        entityId: req.params.id || undefined,
        performedBy: req.user ? req.user._id : undefined,
        changes: req.body && Object.keys(req.body).length > 0 ? req.body : undefined,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      };

      /* Non-blocking write — errors are logged, never thrown */
      AuditLog.create(logEntry).catch((err) => {
        logger.error(`Audit log write failed: ${err.message}`);
      });
    });

    next();
  };
};

module.exports = auditLog;
