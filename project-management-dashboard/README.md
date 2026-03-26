# 📋 ProjectFlow — Project Management Dashboard

A full-stack project management app inspired by Jira, built with **React**, **Node.js**, **PostgreSQL**, and **Docker**. Features a drag-and-drop Kanban board, JWT authentication, and real-time task management.

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, protected routes
- 📁 **Project Management** — Create, update, delete projects with color coding
- 📋 **Kanban Board** — Drag & drop tasks across To Do / In Progress / Review / Done
- 📝 **Task Management** — Create tasks with priority, assignee, due date, and tags
- 📊 **Progress Tracking** — Per-project completion stats and progress bars
- 👥 **Team Members** — Assign tasks to team members
- 🌓 **Dark UI** — Sleek dark-themed interface

## 🚀 Quick Start

### Option 1 — Docker Compose (Recommended)

```bash
git clone https://github.com/YOUR_USERNAME/project-management-dashboard.git
cd project-management-dashboard

docker-compose up -d
```

- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:5000**

### Option 2 — Local Development

**Backend:**
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

Make sure PostgreSQL is running locally and matches your `.env` config.

## 🏗️ Architecture

```
React (Port 3000)
    │
    ▼ REST API
Node.js / Express (Port 5000)
    │
    ├── JWT Auth Middleware
    ├── Rate Limiting + Helmet
    │
    ▼
PostgreSQL (Port 5432)
    ├── users
    ├── projects
    ├── tasks
    └── project_members (join table)
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/projects` | Get all projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project with tasks |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET | `/api/projects/:id/stats` | Project stats |
| GET | `/api/tasks?projectId=` | Get tasks (filterable) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | Update task status (drag & drop) |
| DELETE | `/api/tasks/:id` | Delete task |

## 🗂️ Project Structure

```
project-management-dashboard/
├── backend/
│   ├── src/
│   │   ├── index.js              # Express app entry
│   │   ├── config/database.js    # Sequelize config
│   │   ├── models/               # User, Project, Task
│   │   ├── controllers/          # Auth, Project, Task logic
│   │   ├── routes/               # Express routers
│   │   └── middleware/auth.js    # JWT middleware
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.js                # Routes + auth guards
│   │   ├── context/AuthContext.js
│   │   ├── services/api.js       # Axios + interceptors
│   │   ├── pages/                # Login, Register, Dashboard, ProjectDetail
│   │   └── components/Board/    # Drag & drop Kanban board
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔑 Key Technical Highlights

- **Sequelize ORM** with PostgreSQL — model associations (User ↔ Project many-to-many, Task ↔ Project one-to-many)
- **JWT Auth** with bcryptjs password hashing and token refresh guard
- **Drag & Drop** via `@hello-pangea/dnd` (Atlassian's official DnD library)
- **Axios interceptors** — auto-attach JWT to all requests, redirect to login on 401
- **React Context API** for global auth state
- **Nginx reverse proxy** — serves static React build and proxies `/api` to backend
- **Docker multi-stage build** — optimized frontend image with Nginx

## 📚 Tech Stack

`React 18` `React Router v6` `Node.js` `Express` `Sequelize` `PostgreSQL` `JWT` `bcryptjs` `Docker` `Nginx` `Drag & Drop`

## 📄 License

MIT License
