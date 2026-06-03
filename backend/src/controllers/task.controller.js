/**
 * @module controllers/task
 * @description Thin controller layer for task CRUD endpoints.
 * Delegates all business logic to TaskService.
 */

const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const taskService = require('../services/task.service');

/**
 * @desc    Create a new task
 * @route   POST /api/v1/tasks
 * @access  Private
 */
const create = asyncHandler(async (req, res) => {
  const task = await taskService.create(req.body, req.user.id);
  return ApiResponse.created(res, task, 'Task created successfully');
});

/**
 * @desc    Get all tasks for the authenticated user
 * @route   GET /api/v1/tasks
 * @access  Private
 */
const getAll = asyncHandler(async (req, res) => {
  const { tasks, pagination } = await taskService.getAll(req.query, req.user.id);
  return ApiResponse.success(res, tasks, 'Tasks retrieved successfully', 200, pagination);
});

/**
 * @desc    Get a single task by ID
 * @route   GET /api/v1/tasks/:id
 * @access  Private
 */
const getById = asyncHandler(async (req, res) => {
  const task = await taskService.getById(req.params.id, req.user.id);
  return ApiResponse.success(res, task, 'Task retrieved successfully');
});

/**
 * @desc    Update a task
 * @route   PUT /api/v1/tasks/:id
 * @access  Private
 */
const update = asyncHandler(async (req, res) => {
  const task = await taskService.update(req.params.id, req.body, req.user.id);
  return ApiResponse.success(res, task, 'Task updated successfully');
});

/**
 * @desc    Delete a task (soft-delete)
 * @route   DELETE /api/v1/tasks/:id
 * @access  Private
 */
const remove = asyncHandler(async (req, res) => {
  await taskService.delete(req.params.id, req.user.id);
  return ApiResponse.success(res, null, 'Task deleted successfully');
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
};
