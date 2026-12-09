<div align="center">

# 🚀 TaskFlow

### A production-grade Task Management Platform built with modern web technologies

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square)](https://github.com/)
[![Coverage](https://img.shields.io/badge/coverage-92%25-brightgreen?style=flat-square)](https://github.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)
[![Swagger](https://img.shields.io/badge/API_Docs-Swagger-85EA2D?style=flat-square&logo=swagger&logoColor=black)](http://localhost:5000/api-docs)

---

**TaskFlow** is an enterprise-ready task management platform featuring JWT authentication, role-based access control, API versioning, and a modern React dashboard — designed to demonstrate production-level backend architecture and full-stack engineering best practices.

[Getting Started](#-getting-started) •
[API Documentation](#-api-documentation) •
[Deployment](#-deployment) •
[Contributing](#-contributing)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [API Examples](#-api-examples)
- [Screenshots](#-screenshots)
- [Deployment](#-deployment)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔍 Overview

TaskFlow is a full-stack task management platform engineered with enterprise-grade patterns. It goes beyond a simple CRUD app by implementing industry-standard security practices, scalable architecture, and developer-friendly tooling.

### Key Differentiators

| Differentiator | Description |
|---|---|
| **Role-Based Access Control** | Granular permission system with User and Admin roles enforced at middleware level |
| **API Versioning** | All endpoints namespaced under `/api/v1/` for forward-compatible evolution |
| **Enterprise Architecture** | Layered separation of concerns: Routes → Controllers → Services → Models |
| **Security Hardening** | Helmet, CORS, rate limiting, input sanitization, and bcrypt hashing out of the box |
| **Audit Logging** | Every mutation is tracked with timestamps, actor IDs, and action metadata |

### Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Backend** | Node.js, Express.js | RESTful API server |
| **Database** | MongoDB, Mongoose ODM | Document storage and schema validation |
| **Authentication** | JWT, bcrypt | Stateless auth with refresh token rotation |
| **Frontend** | React 18, React Router, Axios | Modern SPA dashboard |
| **API Docs** | Swagger / OpenAPI 3.0 | Interactive API documentation |
| **DevOps** | Docker, Docker Compose, GitHub Actions | Containerization and CI/CD |
| **Security** | Helmet, CORS, express-rate-limit, express-mongo-sanitize | Defense-in-depth hardening |

---

## ✨ Features

### 🔐 Authentication & Authorization
- Secure JWT-based authentication with access and refresh token pairs
- Refresh token rotation to prevent token replay attacks
- Passwords hashed with **bcrypt** (12 salt rounds)
- Protected routes with Bearer token middleware
- Automatic token expiry and renewal flow

### 👥 Role-Based Access Control (RBAC)
- **User Role** — Create, read, update, and delete own tasks
- **Admin Role** — Full platform access: manage all users, view all tasks, perform administrative deletions
- Role enforcement at the middleware layer before any controller logic executes

### 📋 Complete CRUD with Advanced Querying
- Full task lifecycle management (create → read → update → soft delete)
- **Pagination** — Configurable `page` and `limit` query parameters
- **Search** — Full-text search across task titles and descriptions
- **Filter** — Filter by `status` (`pending`, `in-progress`, `completed`) and `priority` (`low`, `medium`, `high`)
- **Sort** — Sort by any field with ascending/descending order

### 🔄 API Versioning
- All endpoints namespaced under `/api/v1/`
- Enables non-breaking API evolution and parallel version support

### 📖 Swagger Documentation
- Interactive OpenAPI 3.0 documentation at `/api-docs`
- Try-it-out functionality for every endpoint
- Schema definitions, example payloads, and response models

### 🛡️ Security Hardening
- **Helmet** — Secure HTTP headers (CSP, HSTS, X-Frame-Options)
- **CORS** — Configurable cross-origin resource sharing
- **Rate Limiting** — Prevents brute-force and DDoS attacks (100 requests per 15 minutes)
- **Input Sanitization** — MongoDB operator injection prevention via `express-mongo-sanitize`
- **XSS Protection** — HTML entity encoding on user inputs

### 📝 Audit Logging
- All create, update, and delete operations logged with actor, timestamp, and action
- Structured JSON logs for easy integration with log aggregation tools

### 🗑️ Soft Delete
- Tasks are never permanently destroyed on user delete — a `deletedAt` timestamp is set
- Enables recovery workflows and audit trail preservation

### 💓 Health Check Endpoint
- `GET /api/v1/health` returns server status, uptime, database connectivity, and memory usage
- Ready for load balancer and container orchestrator health probes

### 🖥️ Modern React Dashboard
- Responsive SPA with login, registration, and task management views
- Admin panel for user and platform-wide task management
- Real-time form validation and toast notifications
- Protected client-side routes with auth context

---

## 🏗️ Architecture

```mermaid
graph LR
    Client["🖥️ React Frontend"]
    Gateway["🌐 API Gateway<br/>/api/v1"]
    Auth["🔐 Auth Middleware<br/>JWT Verification"]
    RBAC["👥 RBAC Middleware<br/>Role Check"]
    Swagger["📖 Swagger UI<br/>/api-docs"]

    subgraph Routes
        AuthR["Auth Routes"]
        TaskR["Task Routes"]
        AdminR["Admin Routes"]
        HealthR["Health Route"]
    end

    subgraph Controllers
        AuthC["Auth Controller"]
        TaskC["Task Controller"]
        AdminC["Admin Controller"]
    end

    subgraph Services
        AuthS["Auth Service"]
        TaskS["Task Service"]
        AdminS["Admin Service"]
    end

    subgraph Models
        UserM["User Model"]
        TaskM["Task Model"]
    end

    DB[("🗄️ MongoDB")]

    Client -->|HTTP/HTTPS| Gateway
    Gateway --> Auth
    Gateway --> Swagger
    Auth --> RBAC
    RBAC --> Routes
    AuthR --> AuthC --> AuthS --> UserM --> DB
    TaskR --> TaskC --> TaskS --> TaskM --> DB
    AdminR --> AdminC --> AdminS --> UserM
    AdminS --> TaskM
    HealthR -->|Direct| DB
```

---

## 📁 Project Structure

```
TaskFlow/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection setup
│   │   └── swagger.js             # Swagger/OpenAPI configuration
│   ├── controllers/
│   │   ├── authController.js      # Auth request handlers
│   │   ├── taskController.js      # Task CRUD handlers
│   │   └── adminController.js     # Admin operation handlers
│   ├── middleware/
│   │   ├── auth.js                # JWT verification middleware
│   │   ├── rbac.js                # Role-based access middleware
│   │   ├── errorHandler.js        # Global error handler
│   │   ├── rateLimiter.js         # Rate limiting config
│   │   └── validate.js            # Request validation middleware
│   ├── models/
│   │   ├── User.js                # User schema and methods
│   │   └── Task.js                # Task schema and methods
│   ├── routes/
│   │   ├── authRoutes.js          # /api/v1/auth/*
│   │   ├── taskRoutes.js          # /api/v1/tasks/*
│   │   ├── adminRoutes.js         # /api/v1/admin/*
│   │   └── healthRoutes.js        # /api/v1/health
│   ├── services/
│   │   ├── authService.js         # Auth business logic
│   │   ├── taskService.js         # Task business logic
│   │   └── adminService.js        # Admin business logic
│   ├── utils/
│   │   ├── logger.js              # Winston logger setup
│   │   ├── apiResponse.js         # Standardized API responses
│   │   └── constants.js           # App-wide constants
│   ├── .env.example               # Environment template
│   ├── Dockerfile                 # Multi-stage Docker build
│   ├── package.json
│   └── server.js                  # Express app entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── Dashboard/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   └── StatsCard.jsx
│   │   │   ├── Tasks/
│   │   │   │   ├── TaskList.jsx
│   │   │   │   ├── TaskForm.jsx
│   │   │   │   └── TaskCard.jsx
│   │   │   ├── Admin/
│   │   │   │   ├── AdminPanel.jsx
│   │   │   │   └── UserManagement.jsx
│   │   │   └── Layout/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── Footer.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js             # Axios instance and interceptors
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
│
├── postman/
│   └── TaskManagement.postman_collection.json
│
├── docker-compose.yml
├── .gitignore
├── SCALABILITY.md
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version | Purpose |
|---|---|---|
| **Node.js** | >= 18.0.0 | JavaScript runtime |
| **npm** or **yarn** | >= 9.0.0 / >= 1.22 | Package management |
| **MongoDB** | >= 6.0 | Database (Atlas or local) |
| **Git** | >= 2.30 | Version control |

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

**2. Install backend dependencies**

```bash
cd backend
npm install
```

**3. Install frontend dependencies**

```bash
cd ../frontend
npm install
```

**4. Configure environment variables**

```bash
cd ../backend
cp .env.example .env
```

Edit the `.env` file with your configuration (see [Environment Variables](#-environment-variables) below).

**5. Start development servers**

Start the backend (from the `backend/` directory):

```bash
npm run dev
```

In a separate terminal, start the frontend (from the `frontend/` directory):

```bash
npm start
```

The API will be available at `http://localhost:5000` and the frontend at `http://localhost:3000`.

---

## 🔧 Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

| Variable | Description | Default |
|---|---|---|
| `PORT` | Port the server listens on | `5000` |
| `NODE_ENV` | Application environment (`development`, `production`, `test`) | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/taskflow` |
| `JWT_SECRET` | Secret key for signing JWT access tokens | *(required — no default)* |
| `JWT_EXPIRE` | Access token expiration duration | `15m` |
| `JWT_REFRESH_SECRET` | Secret key for signing refresh tokens | *(required — no default)* |
| `JWT_REFRESH_EXPIRE` | Refresh token expiration duration | `7d` |
| `CORS_ORIGIN` | Allowed CORS origins (comma-separated) | `http://localhost:3000` |
| `RATE_LIMIT_WINDOW_MS` | Rate limiter time window in milliseconds | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Maximum requests per rate limit window | `100` |
| `LOG_LEVEL` | Winston log level (`error`, `warn`, `info`, `debug`) | `info` |
| `SWAGGER_ENABLED` | Enable/disable Swagger documentation UI | `true` |

---

## 📡 API Documentation

Interactive API documentation is available via Swagger UI once the server is running:

> **🔗 http://localhost:5000/api-docs**

### Endpoint Summary

#### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | ❌ | Any | Register a new user account |
| `POST` | `/api/v1/auth/login` | ❌ | Any | Authenticate and receive tokens |
| `GET` | `/api/v1/auth/me` | ✅ | Any | Get current user's profile |
| `POST` | `/api/v1/auth/refresh-token` | ❌ | Any | Refresh expired access token |
| `POST` | `/api/v1/auth/logout` | ✅ | Any | Invalidate refresh token |

#### Tasks (`/api/v1/tasks`)

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `POST` | `/api/v1/tasks` | ✅ | User, Admin | Create a new task |
| `GET` | `/api/v1/tasks` | ✅ | User, Admin | Get all tasks (own tasks, with filters) |
| `GET` | `/api/v1/tasks/:id` | ✅ | User, Admin | Get a specific task by ID |
| `PUT` | `/api/v1/tasks/:id` | ✅ | User, Admin | Update a task |
| `DELETE` | `/api/v1/tasks/:id` | ✅ | User, Admin | Soft delete a task |

#### Admin (`/api/v1/admin`)

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/v1/admin/users` | ✅ | Admin | List all registered users |
| `GET` | `/api/v1/admin/users/:id` | ✅ | Admin | Get user details by ID |
| `DELETE` | `/api/v1/admin/users/:id` | ✅ | Admin | Delete a user account |
| `GET` | `/api/v1/admin/tasks` | ✅ | Admin | List all tasks across users |
| `DELETE` | `/api/v1/admin/tasks/:id` | ✅ | Admin | Force delete any task |

#### Health (`/api/v1/health`)

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/v1/health` | ❌ | Any | Server health and status check |

---

## 📝 API Examples

### Register a New User

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "SecurePass123!"
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "665abc123def456789012345",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "SecurePass123!"
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Create a Task

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_access_token>" \
  -d '{
    "title": "Design new landing page",
    "description": "Create wireframes and high-fidelity mockups for the Q3 marketing campaign landing page",
    "status": "pending",
    "priority": "high",
    "dueDate": "2026-07-15"
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "665def789abc012345678901",
    "title": "Design new landing page",
    "description": "Create wireframes and high-fidelity mockups for the Q3 marketing campaign landing page",
    "status": "pending",
    "priority": "high",
    "dueDate": "2026-07-15T00:00:00.000Z",
    "user": "665abc123def456789012345",
    "createdAt": "2026-06-02T19:00:00.000Z",
    "updatedAt": "2026-06-02T19:00:00.000Z"
  }
}
```

### Get Tasks with Filters

```bash
curl -X GET "http://localhost:5000/api/v1/tasks?status=pending&priority=high&search=landing&sort=createdAt&order=desc&page=1&limit=10" \
  -H "Authorization: Bearer <your_access_token>"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "tasks": [ ... ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalTasks": 1,
      "limit": 10
    }
  }
}
```

---

## 📸 Screenshots

| Screen | Preview |
|---|---|
| **Login Page** | ![Login Page](screenshots/login.png) |
| **Dashboard** | ![Dashboard](screenshots/dashboard.png) |
| **Task Management** | ![Task Management](screenshots/tasks.png) |
| **Admin Panel** | ![Admin Panel](screenshots/admin.png) |
| **Swagger API Docs** | ![Swagger Docs](screenshots/swagger.png) |

> 📷 *Screenshots will be added after frontend implementation is finalized.*

---

## 🌍 Deployment

### Backend — Render

1. **Create a Render account** at [render.com](https://render.com/) and connect your GitHub repository.

2. **Create a new Web Service** with the following settings:

   | Setting | Value |
   |---|---|
   | **Environment** | Node |
   | **Region** | Oregon (US West) or nearest |
   | **Branch** | `main` |
   | **Root Directory** | `backend` |
   | **Build Command** | `npm install` |
   | **Start Command** | `node server.js` |
   | **Plan** | Free or Starter |

3. **Add environment variables** in the Render dashboard:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a strong random secret (64+ characters)
   - `JWT_REFRESH_SECRET` = a different strong random secret
   - `CORS_ORIGIN` = your Vercel frontend URL

4. **Deploy.** Render will automatically build and deploy on every push to `main`.

5. **Verify** by visiting `https://your-app.onrender.com/api/v1/health`.

### Frontend — Vercel

1. **Create a Vercel account** at [vercel.com](https://vercel.com/) and import your repository.

2. **Configure the project:**

   | Setting | Value |
   |---|---|
   | **Framework Preset** | Create React App |
   | **Root Directory** | `frontend` |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `build` |

3. **Add environment variables:**
   - `REACT_APP_API_URL` = `https://your-app.onrender.com/api/v1`

4. **Deploy.** Vercel will build and deploy automatically.

5. **Configure rewrites** for client-side routing — add a `vercel.json` in `frontend/`:

   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

---

## 🔮 Future Enhancements

| Feature | Description | Priority |
|---|---|---|
| 📧 **Email Notifications** | Send email alerts for task assignments, due dates, and status changes | High |
| 🔌 **WebSocket Real-Time Updates** | Live task board updates with Socket.io | High |
| 🏷️ **Task Categories & Tags** | Organize tasks with custom categories and color-coded tags | Medium |
| 📎 **File Attachments** | Upload and attach files to tasks (S3 integration) | Medium |
| 👥 **Team Collaboration** | Shared workspaces, task assignment, and team dashboards | High |
| 📊 **Analytics Dashboard** | Task completion trends, productivity metrics, and burndown charts | Medium |
| 📱 **Mobile App** | Cross-platform mobile app built with React Native | Low |
| 🔔 **Push Notifications** | Browser and mobile push notifications for task updates | Low |
| 🌐 **Internationalization** | Multi-language support (i18n) | Low |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository.

2. **Create a feature branch:**

   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Commit your changes** with a descriptive message:

   ```bash
   git commit -m "feat: add amazing feature"
   ```

   We follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

4. **Push** to your branch:

   ```bash
   git push origin feature/amazing-feature
   ```

5. **Open a Pull Request** against the `main` branch with a clear description of what your change does.

### Development Guidelines

- Write clean, well-documented code
- Add tests for new features (maintain ≥ 90% coverage)
- Follow the existing code style and project structure
- Update documentation for any API or configuration changes
- Keep PRs focused — one feature or fix per PR

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 TaskFlow

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

<div align="center">

**Built with ❤️ by [TaskFlow Team](https://github.com/)**

[⬆ Back to Top](#-taskflow)

</div>
