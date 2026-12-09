<div align="center">

# 📈 TaskFlow — Scalability & Production Readiness Guide

*A comprehensive blueprint for scaling TaskFlow from a monolith to a production-grade, distributed system*

</div>

---

## Table of Contents

- [Introduction](#introduction)
- [1. Microservices Migration](#1-microservices-migration)
- [2. Redis Caching Strategy](#2-redis-caching-strategy)
- [3. Load Balancing](#3-load-balancing)
- [4. Database Scaling](#4-database-scaling)
- [5. Queue System (BullMQ)](#5-queue-system-bullmq)
- [6. Logging & Monitoring](#6-logging--monitoring)
- [7. CI/CD Strategy](#7-cicd-strategy)
- [8. Security at Scale](#8-security-at-scale)

---

## Introduction

TaskFlow is currently architected as a well-structured monolith — a deliberate design choice that optimizes for development velocity and operational simplicity in the early stages. As traffic, data volume, and team size grow, the platform is designed to evolve gracefully into a distributed microservices architecture.

This document outlines the scaling roadmap across eight critical dimensions: service decomposition, caching, load balancing, database scaling, asynchronous processing, observability, continuous delivery, and security hardening. Each section provides concrete strategies, configuration examples, and architecture diagrams.

**Scaling Philosophy:** Start monolith, extract services at pain points, and automate everything.

---

## 1. Microservices Migration

### 1.1 Current Monolith Analysis

The existing monolith follows a clean layered architecture (Routes → Controllers → Services → Models) that maps naturally to service boundaries:

```
Current Monolith
├── Auth Module      → Auth Service candidate
├── Task Module      → Task Service candidate
├── Admin Module     → User Service candidate
├── Audit Logging    → Audit Service candidate
└── (Future) Notify  → Notification Service candidate
```

**When to extract:** A module becomes a microservice candidate when it has independent scaling needs, a distinct deployment cadence, or is maintained by a separate team.

### 1.2 Proposed Service Decomposition

| Service | Responsibility | Database | Communication |
|---|---|---|---|
| **Auth Service** | Registration, login, token management, password reset | MongoDB (users collection) | Synchronous REST/gRPC |
| **Task Service** | Task CRUD, querying, filtering, soft delete | MongoDB (tasks collection) | Synchronous REST, async events |
| **User Service** | User profiles, preferences, admin user management | MongoDB (users collection, shared) | Synchronous REST |
| **Notification Service** | Email, push, in-app notifications | Redis (queues) | Async via message queue |
| **Audit Service** | Immutable audit log ingestion and querying | Elasticsearch | Async via message queue |

### 1.3 Inter-Service Communication

| Pattern | Use Case | Technology |
|---|---|---|
| **Synchronous Request/Response** | User authentication checks, task lookups | REST (HTTP/2) or gRPC |
| **Asynchronous Events** | Task created/updated/deleted events, audit logs | RabbitMQ or Apache Kafka |
| **Shared Cache** | Session validation, feature flags | Redis Pub/Sub |

### 1.4 Service Discovery & API Gateway

- **Service Discovery:** Kubernetes DNS for container-native environments; HashiCorp Consul for VM-based deployments
- **API Gateway:** Kong or AWS API Gateway to handle routing, rate limiting, authentication, and request transformation at the edge

### 1.5 Microservices Architecture Diagram

```mermaid
graph TB
    Client["🖥️ Client<br/>(React SPA)"]
    CDN["🌍 CDN<br/>(CloudFront)"]
    Gateway["🚪 API Gateway<br/>(Kong / AWS)"]
    LB["⚖️ Load Balancer<br/>(NGINX / ALB)"]

    subgraph Services ["Microservices Cluster"]
        AuthSvc["🔐 Auth Service<br/>Node.js"]
        TaskSvc["📋 Task Service<br/>Node.js"]
        UserSvc["👤 User Service<br/>Node.js"]
        NotifSvc["🔔 Notification Service<br/>Node.js"]
        AuditSvc["📝 Audit Service<br/>Node.js"]
    end

    subgraph DataStores ["Data Layer"]
        MongoDB[("🗄️ MongoDB<br/>Replica Set")]
        Redis[("⚡ Redis<br/>Cluster")]
        ES[("🔍 Elasticsearch<br/>Cluster")]
    end

    subgraph Messaging ["Message Bus"]
        MQ["📨 RabbitMQ / Kafka"]
    end

    Client --> CDN --> Gateway
    Gateway --> LB
    LB --> AuthSvc
    LB --> TaskSvc
    LB --> UserSvc
    LB --> NotifSvc

    AuthSvc --> MongoDB
    AuthSvc --> Redis
    TaskSvc --> MongoDB
    TaskSvc --> Redis
    UserSvc --> MongoDB

    TaskSvc -->|"task.created"| MQ
    TaskSvc -->|"task.updated"| MQ
    MQ -->|consume| NotifSvc
    MQ -->|consume| AuditSvc
    AuditSvc --> ES
    NotifSvc -->|"Email/Push"| Client
```

### 1.6 Migration Strategy

1. **Phase 1 — Strangler Fig Pattern:** Extract the Auth Service first. Route auth traffic through the gateway to the new service while the monolith continues handling everything else.
2. **Phase 2 — Event-Driven Extraction:** Introduce the message queue. Extract Notification and Audit services as consumers.
3. **Phase 3 — Full Decomposition:** Extract Task and User services. Decommission the monolith.

---

## 2. Redis Caching Strategy

### 2.1 Cache-Aside Pattern

The cache-aside (lazy-loading) pattern is the primary caching strategy. The application checks Redis first; on a cache miss, it reads from MongoDB and populates the cache.

```javascript
// services/taskService.js — Cache-aside implementation
const redis = require('../config/redis');
const Task = require('../models/Task');

const CACHE_TTL = 300; // 5 minutes

async function getTaskById(taskId) {
  const cacheKey = `task:${taskId}`;

  // 1. Check cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // 2. Cache miss — read from database
  const task = await Task.findById(taskId).lean();
  if (!task) return null;

  // 3. Populate cache
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(task));

  return task;
}

async function updateTask(taskId, updates) {
  const task = await Task.findByIdAndUpdate(taskId, updates, { new: true }).lean();

  // Invalidate cache on mutation
  await redis.del(`task:${taskId}`);
  await redis.del(`tasks:user:${task.user}`);

  return task;
}
```

### 2.2 What to Cache

| Data | Cache Key Pattern | TTL | Invalidation Trigger |
|---|---|---|---|
| **User sessions** | `session:{userId}` | 15 min | Logout, token refresh |
| **Task by ID** | `task:{taskId}` | 5 min | Task update, task delete |
| **User's task list** | `tasks:user:{userId}:page:{n}` | 2 min | Any task mutation by user |
| **Dashboard statistics** | `stats:user:{userId}` | 1 min | Task create/update/delete |
| **Admin user list** | `admin:users:page:{n}` | 5 min | User registration, user deletion |
| **Health check** | `health:status` | 30 sec | Automatic TTL expiry |

### 2.3 Cache Invalidation Strategy

| Strategy | When to Use | Implementation |
|---|---|---|
| **TTL-based** | Read-heavy, eventual consistency acceptable | `redis.setex(key, ttl, value)` |
| **Event-driven** | Write-heavy, strong consistency required | Invalidate on mutation in service layer |
| **Pattern-based** | Bulk invalidation (e.g., all task lists for a user) | `redis.keys('tasks:user:123:*')` then delete |

### 2.4 Redis Data Structures

```javascript
// Rate limiting with sorted sets
async function checkRateLimit(userId, limit = 100, windowSecs = 900) {
  const key = `ratelimit:${userId}`;
  const now = Date.now();
  const windowStart = now - (windowSecs * 1000);

  await redis.zremrangebyscore(key, 0, windowStart);
  const count = await redis.zcard(key);

  if (count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  await redis.zadd(key, now, `${now}`);
  await redis.expire(key, windowSecs);

  return { allowed: true, remaining: limit - count - 1 };
}

// Leaderboard / dashboard stats with hashes
await redis.hset(`stats:user:${userId}`, {
  totalTasks: 42,
  completed: 28,
  pending: 10,
  inProgress: 4
});
```

---

## 3. Load Balancing

### 3.1 NGINX Reverse Proxy Configuration

```nginx
# /etc/nginx/conf.d/taskflow.conf

upstream taskflow_api {
    least_conn;  # Route to the server with fewest active connections
    server 127.0.0.1:5001 weight=3;
    server 127.0.0.1:5002 weight=3;
    server 127.0.0.1:5003 weight=2;
    server 127.0.0.1:5004 backup;     # Standby instance

    keepalive 64;  # Persistent connections to upstream
}

server {
    listen 80;
    server_name api.taskflow.io;

    # Redirect HTTP to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.taskflow.io;

    ssl_certificate     /etc/ssl/certs/taskflow.crt;
    ssl_certificate_key /etc/ssl/private/taskflow.key;
    ssl_protocols       TLSv1.2 TLSv1.3;

    # Gzip compression
    gzip on;
    gzip_types application/json text/plain application/javascript;
    gzip_min_length 256;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Strict-Transport-Security "max-age=63072000" always;

    # API proxy
    location /api/ {
        proxy_pass http://taskflow_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 10s;
        proxy_send_timeout    30s;
        proxy_read_timeout    30s;
    }

    # Health check endpoint (no caching)
    location /api/v1/health {
        proxy_pass http://taskflow_api;
        proxy_cache off;
        access_log off;
    }

    # Swagger docs
    location /api-docs {
        proxy_pass http://taskflow_api;
    }
}
```

### 3.2 PM2 Cluster Mode

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'taskflow-api',
    script: 'server.js',
    instances: 'max',        // Use all available CPU cores
    exec_mode: 'cluster',
    max_memory_restart: '500M',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production'
    },
    // Graceful shutdown
    kill_timeout: 5000,
    listen_timeout: 10000,
    // Auto-restart on crash
    autorestart: true,
    watch: false,
    // Logging
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    merge_logs: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

```bash
# Start in cluster mode
pm2 start ecosystem.config.js --env production

# Monitor all instances
pm2 monit

# Zero-downtime reload
pm2 reload taskflow-api
```

### 3.3 Health Check-Based Routing

```nginx
# Active health checks (NGINX Plus or use a sidecar health checker)
upstream taskflow_api {
    zone taskflow_backend 64k;

    server 127.0.0.1:5001;
    server 127.0.0.1:5002;
    server 127.0.0.1:5003;

    # Passive health checks
    # Mark server as unhealthy after 3 failures in 30 seconds
    server 127.0.0.1:5001 max_fails=3 fail_timeout=30s;
    server 127.0.0.1:5002 max_fails=3 fail_timeout=30s;
    server 127.0.0.1:5003 max_fails=3 fail_timeout=30s;
}
```

### 3.4 Horizontal Scaling with Kubernetes

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskflow-api
  labels:
    app: taskflow
    tier: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: taskflow
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: taskflow
    spec:
      containers:
        - name: taskflow-api
          image: taskflow/api:latest
          ports:
            - containerPort: 5000
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
          livenessProbe:
            httpGet:
              path: /api/v1/health
              port: 5000
            initialDelaySeconds: 15
            periodSeconds: 20
          readinessProbe:
            httpGet:
              path: /api/v1/health
              port: 5000
            initialDelaySeconds: 5
            periodSeconds: 10
          envFrom:
            - secretRef:
                name: taskflow-secrets
            - configMapRef:
                name: taskflow-config
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: taskflow-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: taskflow-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

---

## 4. Database Scaling

### 4.1 MongoDB Replica Set

A three-node replica set provides high availability, automatic failover, and read scaling:

```mermaid
graph LR
    App["TaskFlow API"]
    Primary["🟢 Primary<br/>Reads + Writes"]
    Secondary1["🔵 Secondary 1<br/>Read Replica"]
    Secondary2["🔵 Secondary 2<br/>Read Replica"]

    App -->|"writes"| Primary
    App -->|"reads (nearest)"| Secondary1
    App -->|"reads (nearest)"| Secondary2
    Primary -->|"replication"| Secondary1
    Primary -->|"replication"| Secondary2
```

```javascript
// config/db.js — Replica set connection
const mongoose = require('mongoose');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    replicaSet: 'taskflow-rs',
    readPreference: 'secondaryPreferred', // Read from secondaries when possible
    w: 'majority',                         // Write concern: majority acknowledgment
    journal: true,                         // Journal write concern
    maxPoolSize: 50,                       // Connection pool size
    minPoolSize: 10,
    maxIdleTimeMS: 30000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    retryWrites: true,
    retryReads: true,
  });
};
```

### 4.2 Sharding Strategy

For 10M+ tasks, shard the `tasks` collection by `userId` to co-locate a user's tasks on the same shard:

```javascript
// Shard key: hashed userId for even distribution
sh.shardCollection("taskflow.tasks", { user: "hashed" });
```

| Shard Key | Pros | Cons |
|---|---|---|
| `{ user: "hashed" }` | Even distribution, queries by user hit single shard | Range queries across users hit all shards |
| `{ user: 1, createdAt: 1 }` | Good locality for user + time range queries | Potential hot spots for active users |

### 4.3 Index Optimization

```javascript
// models/Task.js — Compound indexes for common query patterns
TaskSchema.index({ user: 1, status: 1, createdAt: -1 });      // User's tasks by status, newest first
TaskSchema.index({ user: 1, priority: 1 });                     // User's tasks by priority
TaskSchema.index({ title: 'text', description: 'text' });       // Full-text search
TaskSchema.index({ deletedAt: 1 }, { sparse: true });           // Soft delete queries
TaskSchema.index({ dueDate: 1 }, { expireAfterSeconds: 0 });    // Optional TTL for archival
```

### 4.4 Connection Pooling

```javascript
// Optimal pool sizing formula:
// connections = (physical_cores * 2) + spindle_disks
// For cloud (no spindles): connections = cores * 2

// Example for 4-core instance across 3 app servers:
// Total connections = 3 servers * 50 pool = 150
// MongoDB max = 150 + 10 (admin overhead) = 160
```

### 4.5 Data Archival Strategy

```javascript
// Archive tasks older than 1 year to cold storage
const archiveOldTasks = async () => {
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 1);

  const oldTasks = await Task.find({
    status: 'completed',
    updatedAt: { $lt: cutoff }
  }).lean();

  // Bulk insert to archive collection
  if (oldTasks.length > 0) {
    await ArchivedTask.insertMany(oldTasks);
    await Task.deleteMany({
      _id: { $in: oldTasks.map(t => t._id) }
    });
  }

  console.log(`Archived ${oldTasks.length} tasks`);
};

// Run weekly via cron or BullMQ scheduled job
```

---

## 5. Queue System (BullMQ)

### 5.1 Use Cases

| Queue | Purpose | Priority | Retry Policy |
|---|---|---|---|
| `email-notifications` | Task assignment, due date reminders, password reset | High | 3 retries, exponential backoff |
| `audit-log` | Persist audit entries to Elasticsearch | Medium | 5 retries, linear backoff |
| `report-generation` | Weekly productivity reports, CSV exports | Low | 2 retries, fixed delay |
| `data-cleanup` | Archive old tasks, purge expired sessions | Low | 1 retry |

### 5.2 Queue Architecture

```mermaid
graph LR
    API["TaskFlow API"]
    Redis[("⚡ Redis")]

    subgraph Queues
        EmailQ["📧 email-notifications"]
        AuditQ["📝 audit-log"]
        ReportQ["📊 report-generation"]
    end

    subgraph Workers
        EmailW["Email Worker<br/>(×2 concurrency)"]
        AuditW["Audit Worker<br/>(×5 concurrency)"]
        ReportW["Report Worker<br/>(×1 concurrency)"]
    end

    API -->|enqueue| EmailQ
    API -->|enqueue| AuditQ
    API -->|enqueue| ReportQ

    EmailQ --> Redis
    AuditQ --> Redis
    ReportQ --> Redis

    Redis --> EmailW
    Redis --> AuditW
    Redis --> ReportW

    EmailW -->|"SMTP"| SendGrid["📨 SendGrid"]
    AuditW --> ES["🔍 Elasticsearch"]
    ReportW --> S3["☁️ S3 Bucket"]

    EmailQ -.->|"failed 3×"| DLQ["☠️ Dead Letter Queue"]
```

### 5.3 Implementation

```javascript
// queues/emailQueue.js
const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');

const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null,
});

// Producer
const emailQueue = new Queue('email-notifications', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 5000 },
  },
});

// Add a job
async function sendTaskNotification(userId, taskId, type) {
  await emailQueue.add('task-notification', {
    userId,
    taskId,
    type,              // 'assigned', 'due_soon', 'completed'
    timestamp: Date.now(),
  }, {
    priority: type === 'due_soon' ? 1 : 3,
    delay: type === 'due_soon' ? 0 : 5000,  // Immediate for due soon
  });
}

// Consumer
const emailWorker = new Worker('email-notifications', async (job) => {
  const { userId, taskId, type } = job.data;

  const user = await UserService.findById(userId);
  const task = await TaskService.findById(taskId);

  await EmailService.send({
    to: user.email,
    subject: getSubject(type, task.title),
    template: `task-${type}`,
    data: { user, task },
  });

  return { sent: true, email: user.email };
}, {
  connection,
  concurrency: 2,
  limiter: { max: 10, duration: 1000 }, // Max 10 emails/second
});

// Event listeners
emailWorker.on('completed', (job, result) => {
  console.log(`✅ Email sent: ${result.email} [Job ${job.id}]`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`❌ Email failed: ${err.message} [Job ${job.id}] Attempt ${job.attemptsMade}`);
});
```

### 5.4 Dead Letter Queue

```javascript
// Move permanently failed jobs to a dead letter queue for manual investigation
emailWorker.on('failed', async (job, err) => {
  if (job.attemptsMade >= job.opts.attempts) {
    const dlq = new Queue('dead-letter', { connection });
    await dlq.add('failed-email', {
      originalQueue: 'email-notifications',
      originalJob: job.data,
      error: err.message,
      failedAt: new Date().toISOString(),
      attempts: job.attemptsMade,
    });
  }
});
```

### 5.5 Monitoring with Bull Board

```javascript
// server.js — Mount Bull Board dashboard
const { createBullBoard } = require('@bull-board/api');
const { BullMQAdapter } = require('@bull-board/api/bullMQAdapter');
const { ExpressAdapter } = require('@bull-board/express');

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [
    new BullMQAdapter(emailQueue),
    new BullMQAdapter(auditQueue),
    new BullMQAdapter(reportQueue),
  ],
  serverAdapter,
});

app.use('/admin/queues', authMiddleware, adminMiddleware, serverAdapter.getRouter());
```

---

## 6. Logging & Monitoring

### 6.1 Structured Logging with Correlation IDs

```javascript
// middleware/correlationId.js
const { v4: uuidv4 } = require('uuid');

function correlationId(req, res, next) {
  req.correlationId = req.headers['x-correlation-id'] || uuidv4();
  res.setHeader('X-Correlation-ID', req.correlationId);
  next();
}

// utils/logger.js — Winston with structured JSON output
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'taskflow-api',
    version: process.env.npm_package_version,
  },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error', maxsize: 10485760, maxFiles: 5 }),
    new winston.transports.File({ filename: 'logs/combined.log', maxsize: 10485760, maxFiles: 10 }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(winston.format.colorize(), winston.format.simple()),
  }));
}
```

**Sample structured log output:**

```json
{
  "timestamp": "2026-06-02T19:05:12.345Z",
  "level": "info",
  "service": "taskflow-api",
  "correlationId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "message": "Task created",
  "userId": "665abc123def456789012345",
  "taskId": "665def789abc012345678901",
  "action": "CREATE",
  "duration": 45,
  "statusCode": 201
}
```

### 6.2 ELK Stack Architecture

```mermaid
graph LR
    App["TaskFlow API<br/>(Winston)"]
    Filebeat["📦 Filebeat<br/>Log Shipper"]
    Logstash["⚙️ Logstash<br/>Processing"]
    ES["🔍 Elasticsearch<br/>Storage & Search"]
    Kibana["📊 Kibana<br/>Visualization"]

    App -->|"JSON logs"| Filebeat
    Filebeat -->|"ship"| Logstash
    Logstash -->|"index"| ES
    ES --> Kibana
```

```yaml
# filebeat.yml
filebeat.inputs:
  - type: log
    enabled: true
    paths:
      - /app/logs/*.log
    json.keys_under_root: true
    json.add_error_key: true

output.logstash:
  hosts: ["logstash:5044"]

processors:
  - add_host_metadata: ~
  - add_docker_metadata: ~
```

### 6.3 Prometheus + Grafana Metrics

```javascript
// middleware/metrics.js
const promClient = require('prom-client');

// Default metrics (CPU, memory, event loop lag)
promClient.collectDefaultMetrics({ prefix: 'taskflow_' });

// Custom metrics
const httpRequestDuration = new promClient.Histogram({
  name: 'taskflow_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

const httpRequestTotal = new promClient.Counter({
  name: 'taskflow_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

const activeConnections = new promClient.Gauge({
  name: 'taskflow_active_connections',
  help: 'Number of active connections',
});

// Middleware
function metricsMiddleware(req, res, next) {
  const start = Date.now();
  activeConnections.inc();

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;

    httpRequestDuration.labels(req.method, route, res.statusCode).observe(duration);
    httpRequestTotal.labels(req.method, route, res.statusCode).inc();
    activeConnections.dec();
  });

  next();
}

// Expose /metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', promClient.register.contentType);
  res.end(await promClient.register.metrics());
});
```

### 6.4 Alerting Strategy

| Alert | Condition | Severity | Channel |
|---|---|---|---|
| **High Error Rate** | 5xx errors > 5% of traffic for 5 min | 🔴 Critical | PagerDuty + Slack |
| **High Latency** | p95 latency > 2s for 10 min | 🟠 Warning | Slack |
| **Database Connection Pool** | Available connections < 5 for 2 min | 🔴 Critical | PagerDuty |
| **Memory Usage** | RSS > 80% of limit for 5 min | 🟠 Warning | Slack |
| **Queue Backlog** | Queue depth > 1000 for 10 min | 🟡 Info | Slack |
| **Health Check Failure** | `/api/v1/health` returns non-200 for 1 min | 🔴 Critical | PagerDuty + Slack |
| **Disk Usage** | Log volume disk > 85% | 🟠 Warning | Slack |

---

## 7. CI/CD Strategy

### 7.1 GitHub Actions Pipeline

```yaml
# .github/workflows/ci-cd.yml
name: TaskFlow CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ─── Stage 1: Lint ───────────────────────────
  lint:
    name: 🔍 Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      - run: cd backend && npm ci
      - run: cd backend && npm run lint

  # ─── Stage 2: Test ──────────────────────────
  test:
    name: 🧪 Test
    runs-on: ubuntu-latest
    needs: lint
    services:
      mongodb:
        image: mongo:7
        ports:
          - 27017:27017
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      - run: cd backend && npm ci
      - run: cd backend && npm test -- --coverage
        env:
          MONGODB_URI: mongodb://localhost:27017/taskflow_test
          JWT_SECRET: test-secret-key-ci
          JWT_REFRESH_SECRET: test-refresh-secret-key-ci
          NODE_ENV: test
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: backend/coverage/

  # ─── Stage 3: Build Docker Image ────────────
  build:
    name: 🏗️ Build
    runs-on: ubuntu-latest
    needs: test
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: ${{ github.ref == 'refs/heads/main' }}
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ─── Stage 4: Deploy ────────────────────────
  deploy-staging:
    name: 🚀 Deploy Staging
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
      - name: Deploy to staging
        run: |
          curl -X POST "${{ secrets.RENDER_DEPLOY_HOOK_STAGING }}"

  deploy-production:
    name: 🚀 Deploy Production
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to production
        run: |
          curl -X POST "${{ secrets.RENDER_DEPLOY_HOOK_PRODUCTION }}"
```

### 7.2 Pipeline Visualization

```mermaid
graph LR
    Push["📝 Git Push"]
    Lint["🔍 Lint<br/>ESLint"]
    Test["🧪 Test<br/>Jest + Coverage"]
    Build["🏗️ Build<br/>Docker Image"]
    Staging["🟡 Deploy<br/>Staging"]
    Prod["🟢 Deploy<br/>Production"]

    Push --> Lint --> Test --> Build
    Build -->|develop| Staging
    Build -->|main| Prod
```

### 7.3 Environment Management

| Environment | Branch | Purpose | URL |
|---|---|---|---|
| **Development** | `feature/*` | Local development | `localhost:5000` |
| **Staging** | `develop` | Integration testing, QA | `staging.taskflow.io` |
| **Production** | `main` | Live user traffic | `api.taskflow.io` |

### 7.4 Blue-Green Deployments

```mermaid
graph LR
    LB["⚖️ Load Balancer"]
    Blue["🔵 Blue (v1.2.0)<br/>Current Production"]
    Green["🟢 Green (v1.3.0)<br/>New Version"]
    DB[("🗄️ MongoDB")]

    LB -->|"100% traffic"| Blue
    LB -.->|"0% traffic"| Green
    Blue --> DB
    Green --> DB

    style Green stroke-dasharray: 5 5
```

**Cutover process:**

1. Deploy new version to the Green environment
2. Run smoke tests against Green
3. Gradually shift traffic: 10% → 25% → 50% → 100%
4. Monitor error rates and latency
5. If issues detected, instant rollback by routing 100% back to Blue

### 7.5 Rollback Strategy

```bash
# Instant rollback via container image tag
docker pull ghcr.io/taskflow/api:previous-stable-sha
docker tag ghcr.io/taskflow/api:previous-stable-sha ghcr.io/taskflow/api:latest
docker push ghcr.io/taskflow/api:latest

# Kubernetes rollback
kubectl rollout undo deployment/taskflow-api

# Check rollout history
kubectl rollout history deployment/taskflow-api
```

---

## 8. Security at Scale

### 8.1 Defense-in-Depth Architecture

```mermaid
graph TB
    Internet["🌍 Internet"]
    WAF["🛡️ WAF<br/>(AWS WAF / Cloudflare)"]
    DDoS["🔒 DDoS Protection<br/>(Cloudflare / AWS Shield)"]
    LB["⚖️ Load Balancer<br/>(TLS Termination)"]
    Gateway["🚪 API Gateway<br/>(Rate Limiting, Auth)"]
    App["📦 Application<br/>(Helmet, Sanitization)"]
    DB["🗄️ Database<br/>(Encrypted, Restricted)"]
    Vault["🔐 HashiCorp Vault<br/>(Secret Management)"]

    Internet --> WAF --> DDoS --> LB --> Gateway --> App --> DB
    Vault -.->|"inject secrets"| App
    Vault -.->|"rotate credentials"| DB
```

### 8.2 Web Application Firewall (WAF)

| Rule Set | Protection |
|---|---|
| **OWASP Core Rule Set** | SQL injection, XSS, command injection, path traversal |
| **Rate-based rules** | Volumetric attack mitigation (>2000 req/5min from single IP) |
| **Geo-blocking** | Block traffic from sanctioned or non-operational regions |
| **Bot protection** | Challenge suspicious automated traffic |
| **Custom rules** | Block known malicious payloads targeting the API |

### 8.3 Secret Management with HashiCorp Vault

```javascript
// config/vault.js — Dynamic secret retrieval
const vault = require('node-vault')({
  apiVersion: 'v1',
  endpoint: process.env.VAULT_ADDR || 'http://vault:8200',
  token: process.env.VAULT_TOKEN,
});

async function getSecrets() {
  const { data } = await vault.read('secret/data/taskflow/production');

  return {
    jwtSecret: data.data.JWT_SECRET,
    jwtRefreshSecret: data.data.JWT_REFRESH_SECRET,
    mongoUri: data.data.MONGODB_URI,
    redisUrl: data.data.REDIS_URL,
  };
}

// Dynamic database credentials (auto-rotating)
async function getDatabaseCredentials() {
  const { data } = await vault.read('database/creds/taskflow-role');
  return {
    username: data.username,
    password: data.password,
    leaseDuration: data.lease_duration,
  };
}
```

### 8.4 mTLS Between Services

In a microservices architecture, enforce mutual TLS (mTLS) so that every service-to-service call is authenticated and encrypted:

```yaml
# Istio service mesh mTLS policy
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: taskflow
spec:
  mtls:
    mode: STRICT  # All traffic must use mTLS
```

### 8.5 OWASP Compliance Checklist

| OWASP Top 10 (2021) | Status | Implementation |
|---|---|---|
| **A01: Broken Access Control** | ✅ Mitigated | RBAC middleware, ownership checks on all mutations |
| **A02: Cryptographic Failures** | ✅ Mitigated | bcrypt password hashing, JWT with strong secrets, TLS everywhere |
| **A03: Injection** | ✅ Mitigated | Mongoose schema validation, `express-mongo-sanitize`, parameterized queries |
| **A04: Insecure Design** | ✅ Mitigated | Layered architecture, input validation at controller and model layers |
| **A05: Security Misconfiguration** | ✅ Mitigated | Helmet headers, environment-specific configs, disabled stack traces in production |
| **A06: Vulnerable Components** | 🟡 Ongoing | `npm audit` in CI pipeline, Dependabot alerts enabled |
| **A07: Auth Failures** | ✅ Mitigated | Refresh token rotation, rate-limited login, account lockout after 5 failed attempts |
| **A08: Data Integrity Failures** | ✅ Mitigated | Input validation with Joi/express-validator, signed JWTs |
| **A09: Logging Failures** | ✅ Mitigated | Structured audit logging, correlation IDs, tamper-evident log storage |
| **A10: SSRF** | ✅ Mitigated | No outbound requests based on user input, URL allowlisting |

---

<div align="center">

*This document is a living blueprint. It will be updated as TaskFlow evolves and new scaling challenges emerge.*

**Last updated:** June 2026

</div>
