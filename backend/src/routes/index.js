/**
 * @module routes
 * @description Top-level router that mounts versioned API routers.
 * Future API versions can be added here (e.g. /v2).
 */

const { Router } = require('express');
const v1Router = require('./v1');

const router = Router();

router.use('/v1', v1Router);

module.exports = router;
