/**
 * @module services/user
 * @description Admin-oriented business logic for user management —
 * paginated listing, lookup, and soft-deletion.
 */

const User = require('../models/User.model');
const { NotFoundError } = require('../utils/ApiError');
const { PAGINATION_DEFAULTS } = require('../utils/constants');

class UserService {
  /**
   * Paginated list of all non-deleted users (passwords excluded by schema).
   * @param {Object} query - { page, limit }
   * @returns {Promise<{ users: Array, pagination: Object }>}
   */
  async getAll(query) {
    const {
      page = PAGINATION_DEFAULTS.page,
      limit = PAGINATION_DEFAULTS.limit,
    } = query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(
      parseInt(limit, 10) || PAGINATION_DEFAULTS.limit,
      PAGINATION_DEFAULTS.maxLimit,
    );
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(),
    ]);

    return {
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  /**
   * Find a single user by ID.
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async getById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  /**
   * Soft-delete a user.
   * @param {string} userId
   * @returns {Promise<{ message: string }>}
   */
  async delete(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    user.isDeleted = true;
    await user.save();

    return { message: 'User deleted successfully' };
  }
}

module.exports = new UserService();
