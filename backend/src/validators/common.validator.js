/**
 * @module validators/common
 * @description Shared validators reused across multiple route files.
 */

const { param } = require('express-validator');

/** Validates that :id is a valid MongoDB ObjectId */
const mongoIdValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
];

module.exports = {
  mongoIdValidator,
};
