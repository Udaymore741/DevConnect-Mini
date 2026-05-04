# DevConnect Mini

A full-stack MERN application where developers can share their projects, connect with others, and engage through a like system.

> 🚀 Live Demo: [coming soon]

---

## Features

- User registration and login with secure password hashing
- JWT-based authentication with session persistence
- Create, edit, and delete project posts
- Like/unlike toggle on any post
- Responsive UI that works on mobile and desktop

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Database  | MongoDB (Atlas or local)          |
| Backend   | Node.js, Express.js               |
| Frontend  | React.js, Vite                    |
| Styling   | Tailwind CSS                      |
| Auth      | JSON Web Tokens (JWT), bcryptjs   |

---

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas account or a local MongoDB instance

### 1. Clone the repository

```bash
git clone <repo-url>
cd devconnect-mini
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in the values in .env (see Environment Variables section below)
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL to your backend URL (e.g. http://localhost:5000)
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000` by default.

---

## API Endpoints

| Method | Endpoint                  | Auth Required | Description                          |
|--------|---------------------------|:-------------:|--------------------------------------|
| POST   | `/api/auth/register`      | No            | Register a new user account          |
| POST   | `/api/auth/login`         | No            | Log in and receive a JWT             |
| GET    | `/api/user/profile`       | Yes           | Get the authenticated user's profile |
| GET    | `/api/posts`              | No            | Retrieve all posts (newest first)    |
| POST   | `/api/posts`              | Yes           | Create a new post                    |
| PUT    | `/api/posts/:id`          | Yes (owner)   | Update an existing post              |
| DELETE | `/api/posts/:id`          | Yes (owner)   | Delete a post                        |
| POST   | `/api/posts/:id/like`     | Yes           | Toggle like on a post                |

All responses follow the envelope format:

```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "Error description" }
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable        | Description                                          | Example                        |
|-----------------|------------------------------------------------------|--------------------------------|
| `PORT`          | Port the Express server listens on                   | `5000`                         |
| `MONGO_URI`     | MongoDB connection string                            | `mongodb+srv://...`            |
| `JWT_SECRET`    | Secret key used to sign and verify JWTs              | `a-long-random-secret`         |
| `CLIENT_ORIGIN` | Frontend URL allowed by CORS                         | `http://localhost:5173`        |

### Frontend (`frontend/.env`)

| Variable        | Description                                          | Example                        |
|-----------------|------------------------------------------------------|--------------------------------|
| `VITE_API_URL`  | Base URL of the backend API                          | `http://localhost:5000`        |

---

## Running Tests

```bash
# Backend tests
npm test --prefix backend

# Frontend tests
npm test --prefix frontend
```
