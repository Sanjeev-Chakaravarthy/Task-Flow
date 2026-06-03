/**
 * @module services/task
 * @description Business logic for task CRUD with ownership enforcement,
 * filtering, full-text search, pagination, and sorting.
 */

const Task = require('../models/Task.model');
const { NotFoundError } = require('../utils/ApiError');
const { PAGINATION_DEFAULTS } = require('../utils/constants');

class TaskService {
  /**
   * Create a new task owned by the authenticated user.
   * @param {Object} taskData - Validated task fields
   * @param {string} userId   - Owner's ObjectId
   * @returns {Promise<Object>} Created task document
   */
  async create(taskData, userId) {
    const task = await Task.create({ ...taskData, createdBy: userId });
    return task;
  }

  /**
   * List tasks belonging to the authenticated user with filtering, search,
   * pagination, and sorting.
   *
   * @param {Object} query  - Query-string parameters
   * @param {string} userId - Owner's ObjectId
   * @returns {Promise<{ tasks: Array, pagination: Object }>}
   */
  async getAll(query, userId) {
    const {
      page = PAGINATION_DEFAULTS.page,
      limit = PAGINATION_DEFAULTS.limit,
      status,
      priority,
      search,
      sort = 'createdAt',
      order = 'desc',
    } = query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(
      parseInt(limit, 10) || PAGINATION_DEFAULTS.limit,
      PAGINATION_DEFAULTS.maxLimit,
    );
    const skip = (pageNum - 1) * limitNum;

    /* Build filter */
    const filter = { createdBy: userId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    /* Substring search (case-insensitive) */
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    /* Sorting */
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sort]: sortOrder };

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortObj).skip(skip).limit(limitNum),
      Task.countDocuments(filter),
    ]);

    return {
      tasks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  /**
   * Retrieve a single task by ID, scoped to the authenticated user.
   * @param {string} taskId
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async getById(taskId, userId) {
    const task = await Task.findOne({ _id: taskId, createdBy: userId });
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    return task;
  }

  /**
   * Update a task owned by the authenticated user.
   * @param {string} taskId
   * @param {Object} updateData
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async update(taskId, updateData, userId) {
    const task = await Task.findOneAndUpdate(
      { _id: taskId, createdBy: userId, isDeleted: false },
      updateData,
      { new: true, runValidators: true },
    );
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    return task;
  }

  /**
   * Soft-delete a task owned by the authenticated user.
   * @param {string} taskId
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async delete(taskId, userId) {
    const task = await Task.findOneAndUpdate(
      { _id: taskId, createdBy: userId, isDeleted: false },
      { isDeleted: true },
      { new: true },
    );
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    return task;
  }

  /**
   * Admin: list all tasks across every user with filtering, search,
   * pagination, and sorting.
   * @param {Object} query
   * @returns {Promise<{ tasks: Array, pagination: Object }>}
   */
  async adminGetAll(query) {
    const {
      page = PAGINATION_DEFAULTS.page,
      limit = PAGINATION_DEFAULTS.limit,
      status,
      priority,
      search,
      sort = 'createdAt',
      order = 'desc',
    } = query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(
      parseInt(limit, 10) || PAGINATION_DEFAULTS.limit,
      PAGINATION_DEFAULTS.maxLimit,
    );
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sort]: sortOrder };

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortObj).skip(skip).limit(limitNum).populate('createdBy', 'name email'),
      Task.countDocuments(filter),
    ]);

    return {
      tasks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  /**
   * Admin: soft-delete any task regardless of ownership.
   * @param {string} taskId
   * @returns {Promise<Object>}
   */
  async adminDelete(taskId) {
    const task = await Task.findOneAndUpdate(
      { _id: taskId, isDeleted: false },
      { isDeleted: true },
      { new: true },
    );
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    return task;
  }
}

module.exports = new TaskService();
