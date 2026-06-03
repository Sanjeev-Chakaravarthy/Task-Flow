/**
 * @module controllers/adminStats
 * @description Exposes global database statistics for the Admin Dashboard.
 */

const User = require('../models/User.model');
const Task = require('../models/Task.model');
const AuditLog = require('../models/AuditLog.model');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get Global Admin Dashboard Stats
 * @route   GET /api/v1/admin/stats
 * @access  Private/Admin
 */
const getAdminStats = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // 1. Fetch totals and active users (distinct users performing actions in the last 7 days)
  const [totalUsers, activeUsersList, totalTasks] = await Promise.all([
    User.countDocuments({ isDeleted: false }),
    AuditLog.distinct('performedBy', { createdAt: { $gte: sevenDaysAgo } }),
    Task.countDocuments({ isDeleted: false }),
  ]);

  const activeUsersCount = activeUsersList.filter(Boolean).length;

  // 2. Task status distribution
  const taskDistributionRaw = await Task.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const taskDistribution = {
    pending: 0,
    inProgress: 0,
    completed: 0,
  };

  taskDistributionRaw.forEach((item) => {
    if (item._id === 'pending') taskDistribution.pending = item.count;
    if (item._id === 'in-progress') taskDistribution.inProgress = item.count;
    if (item._id === 'completed') taskDistribution.completed = item.count;
  });

  // 3. User growth (past 30 days registration trend)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const userGrowthRaw = await User.aggregate([
    {
      $match: {
        isDeleted: false,
        createdAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const userGrowth = userGrowthRaw.map((item) => ({
    date: item._id,
    users: item.count,
  }));

  // 4. Task priority distribution
  const taskPriorityRaw = await Task.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 },
      },
    },
  ]);

  const taskPriority = {
    low: 0,
    medium: 0,
    high: 0,
  };

  taskPriorityRaw.forEach((item) => {
    if (item._id === 'low') taskPriority.low = item.count;
    if (item._id === 'medium') taskPriority.medium = item.count;
    if (item._id === 'high') taskPriority.high = item.count;
  });

  return ApiResponse.success(res, {
    totalUsers,
    activeUsers: activeUsersCount,
    totalTasks,
    taskDistribution,
    taskPriority,
    userGrowth,
  }, 'Admin statistics retrieved successfully');
});

module.exports = {
  getAdminStats,
};
