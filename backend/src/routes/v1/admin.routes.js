/**
 * @module routes/v1/admin
 * @description Admin-only routes for user and task management.
 * All routes require authentication and the 'admin' role.
 */

const { Router } = require('express');
const authenticate = require('../../middleware/auth.middleware');
const authorize = require('../../middleware/role.middleware');
const validate = require('../../middleware/validate.middleware');
const auditLog = require('../../middleware/auditLog.middleware');
const { mongoIdValidator } = require('../../validators/common.validator');
const { taskQueryValidator } = require('../../validators/task.validator');
const userController = require('../../controllers/user.controller');
const taskController = require('../../controllers/task.controller');
const { getAdminStats } = require('../../controllers/adminStats.controller');
const taskService = require('../../services/task.service');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

const router = Router();

/* All admin routes require authentication + admin role */
router.use(authenticate, authorize('admin'));

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     tags: [Admin]
 *     summary: Get global admin dashboard analytics
 *     description: Returns global counts, active user metrics, status breakdown, priority counts, and growth data.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Stats retrieved successfully
 */
router.get('/stats', getAdminStats);

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only user and task management
 */

/* ── User management ───────────────────────────────────────────────── */

/**
 * @swagger
 * /admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all users
 *     description: Retrieve a paginated list of all users (admin only).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 meta:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden — admin only
 */
router.get('/users', userController.getAll);

/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Get user by ID
 *     description: Retrieve a single user by their ID (admin only).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User MongoDB ObjectId
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 */
router.get('/users/:id', mongoIdValidator, validate, userController.getById);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Delete a user
 *     description: Soft-delete a user (admin only).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User MongoDB ObjectId
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 */
router.delete(
  '/users/:id',
  mongoIdValidator,
  validate,
  auditLog('DELETE', 'User'),
  userController.remove,
);

/* ── Task management ───────────────────────────────────────────────── */

/**
 * @swagger
 * /admin/tasks:
 *   get:
 *     tags: [Admin]
 *     summary: Get all tasks (admin)
 *     description: Retrieve a paginated list of all tasks across all users (admin only).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Filter by priority
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Full-text search
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Task'
 *                 meta:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden
 */
router.get(
  '/tasks',
  taskQueryValidator,
  validate,
  asyncHandler(async (req, res) => {
    const { tasks, pagination } = await taskService.adminGetAll(req.query);
    return ApiResponse.success(res, tasks, 'Tasks retrieved successfully', 200, pagination);
  }),
);

/**
 * @swagger
 * /admin/tasks/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Delete any task (admin)
 *     description: Soft-delete any task regardless of ownership (admin only).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Task not found
 */
router.delete(
  '/tasks/:id',
  mongoIdValidator,
  validate,
  auditLog('DELETE', 'Task'),
  asyncHandler(async (req, res) => {
    await taskService.adminDelete(req.params.id);
    return ApiResponse.success(res, null, 'Task deleted successfully');
  }),
);

module.exports = router;
