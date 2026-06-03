/**
 * @module controllers/user
 * @description Thin controller layer for admin user management endpoints.
 * Delegates all business logic to UserService.
 */

const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const userService = require('../services/user.service');

/**
 * @desc    Get all users (admin)
 * @route   GET /api/v1/admin/users
 * @access  Private/Admin
 */
const getAll = asyncHandler(async (req, res) => {
  const { users, pagination } = await userService.getAll(req.query);
  return ApiResponse.success(res, users, 'Users retrieved successfully', 200, pagination);
});

/**
 * @desc    Get user by ID (admin)
 * @route   GET /api/v1/admin/users/:id
 * @access  Private/Admin
 */
const getById = asyncHandler(async (req, res) => {
  const user = await userService.getById(req.params.id);
  return ApiResponse.success(res, user, 'User retrieved successfully');
});

/**
 * @desc    Delete user (soft-delete, admin)
 * @route   DELETE /api/v1/admin/users/:id
 * @access  Private/Admin
 */
const remove = asyncHandler(async (req, res) => {
  const result = await userService.delete(req.params.id);
  return ApiResponse.success(res, result, 'User deleted successfully');
});

module.exports = {
  getAll,
  getById,
  remove,
};
