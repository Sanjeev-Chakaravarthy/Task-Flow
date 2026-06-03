/**
 * @module routes/v1/stats
 * @description Telemetry metrics route.
 */

const { Router } = require('express');
const { getApiMetrics } = require('../../controllers/stats.controller');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Stats
 *   description: Telemetry and monitoring
 */

/**
 * @swagger
 * /stats:
 *   get:
 *     tags: [Stats]
 *     summary: Retrieve server telemetry and request statistics
 *     description: Returns request volume, response time averages, method counts, status code details, and hardware utilization details.
 *     responses:
 *       200:
 *         description: Telemetry statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Telemetry metrics retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     uptime:
 *                       type: string
 *                       example: '542s'
 *                     requests:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 45
 *                         success:
 *                           type: integer
 *                           example: 42
 *                         error:
 *                           type: integer
 *                           example: 3
 *                         averageLatencyMs:
 *                           type: number
 *                           example: 12.35
 */
router.get('/', getApiMetrics);

module.exports = router;
