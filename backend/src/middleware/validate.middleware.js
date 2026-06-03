/**
 * @module middleware/validate
 * @description Collects express-validator errors and throws a structured
 * ValidationError when any field fails validation.
 */

const { validationResult } = require('express-validator');
const { ValidationError } = require('../utils/ApiError');

/**
 * Express middleware that inspects the express-validator result bag.
 * If there are errors it throws a ValidationError with a formatted array
 * of { field, message, value } objects.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} _res
 * @param {import('express').NextFunction} next
 */
const validate = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    throw new ValidationError('Validation failed', formattedErrors);
  }

  next();
};

module.exports = validate;
