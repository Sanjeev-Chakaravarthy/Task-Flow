/**
 * @module routes/v1/health
 * @description Health-check route for uptime monitoring.
 */

const { Router } = require('express');
const { healthCheck } = require('../../controllers/health.controller');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Health
 *   description: Server health monitoring
 */

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check
 *     description: Returns server health status including uptime, memory usage, and MongoDB connection state.
 *     responses:
 *       200:
 *         description: Server is healthy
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
 *                   example: Server is healthy
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: healthy
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     uptime:
 *                       type: string
 *                       example: '1234s'
 *                     environment:
 *                       type: string
 *                       example: development
 *                     memoryUsage:
 *                       type: object
 *                       properties:
 *                         rss:
 *                           type: string
 *                           example: '50MB'
 *                         heapUsed:
 *                           type: string
 *                           example: '25MB'
 *                         heapTotal:
 *                           type: string
 *                           example: '40MB'
 *                     mongoStatus:
 *                       type: string
 *                       example: connected
 */
router.get('/', healthCheck);

module.exports = router;
