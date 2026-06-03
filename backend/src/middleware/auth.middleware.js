/**
 * @module middleware/auth
 * @description Extracts and verifies a JWT access token from the Authorization
 * header, then attaches the authenticated user to req.user.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const config = require('../config');
const { UnauthorizedError } = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Express middleware – requires a valid Bearer JWT on every request it protects.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  /* 1. Extract token from header or cookies */
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new UnauthorizedError('Access token is missing or malformed');
  }

  /* 2. Verify token */
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwt.accessSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Access token has expired');
    }
    throw new UnauthorizedError('Invalid access token');
  }

  /* 3. Look up user (password excluded by schema default) */
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new UnauthorizedError('User associated with this token no longer exists');
  }

  if (user.isDeleted) {
    throw new UnauthorizedError('User account has been deactivated');
  }

  /* 4. Attach to request */
  req.user = user;
  next();
});

module.exports = authenticate;
