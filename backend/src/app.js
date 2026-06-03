/**
 * @module app
 * @description Express application setup.
 * Configures security headers, body parsers, logging, rate limiting,
 * Swagger UI, API routes, and the global error handler.
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./config/swagger');
const config = require('./config');
const { globalLimiter } = require('./middleware/rateLimiter.middleware');
const { metricsMiddleware } = require('./middleware/metrics.middleware');
const errorHandler = require('./middleware/errorHandler.middleware');
const routes = require('./routes');
const { NotFoundError } = require('./utils/ApiError');
const passport = require('passport');
require('./config/passport');

const app = express();

// Trust proxy for secure cookies and correct HTTPS redirect resolution on cloud deployments
app.set('trust proxy', 1);

/* ── Telemetry metrics ─────────────────────────────────────────────── */
app.use(metricsMiddleware);

/* ── Passport Initialisation ───────────────────────────────────────── */
app.use(passport.initialize());

/* ── Security headers ──────────────────────────────────────────────── */
app.use(helmet());

/* ── CORS ──────────────────────────────────────────────────────────── */
app.use(
  cors({
    origin: config.cors.origin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  }),
);

/* ── HTTP request logging ──────────────────────────────────────────── */
app.use(morgan('dev'));

/* ── Body parsers ──────────────────────────────────────────────────── */
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* ── Cookie parser ─────────────────────────────────────────────────── */
app.use(cookieParser());

/* ── NoSQL injection prevention ────────────────────────────────────── */
app.use(mongoSanitize());

/* ── HTTP parameter pollution protection ───────────────────────────── */
app.use(hpp());

/* ── Global rate limiter ───────────────────────────────────────────── */
app.use(globalLimiter);

/* ── Swagger UI ────────────────────────────────────────────────────── */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customSiteTitle: 'Task Management API Docs',
}));

/* ── API routes ────────────────────────────────────────────────────── */
app.use('/api', routes);

/* ── 404 catch-all ─────────────────────────────────────────────────── */
app.all('*', (req, _res, next) => {
  next(new NotFoundError(`Route ${req.originalUrl} not found`));
});

/* ── Global error handler (must be last) ───────────────────────────── */
app.use(errorHandler);

module.exports = app;
