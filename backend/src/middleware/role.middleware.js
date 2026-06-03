/**
 * @module middleware/role
 * @description Role-based access control middleware.
 * Returns a factory function so allowed roles can be declared at the route level.
 */

const { ForbiddenError } = require('../utils/ApiError');

/**
 * Creates middleware that restricts access to the specified roles.
 * Must be placed *after* the authenticate middleware so req.user exists.
 *
 * @param {...string} roles - Allowed role strings (e.g., 'admin', 'user')
 * @returns {import('express').RequestHandler}
 */
const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new ForbiddenError('Authentication required before authorisation check');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `Role '${req.user.role}' is not authorised to access this resource`,
      );
    }

    next();
  };
};

module.exports = authorize;
