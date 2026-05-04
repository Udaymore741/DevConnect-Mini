# Tasks

## Task List

- [x] 1. Project Scaffolding
  - [x] 1.1 Initialize backend: `npm init`, install express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv, express-validator
  - [x] 1.2 Initialize frontend: Vite + React, install axios, react-router-dom, react-hot-toast, tailwindcss
  - [x] 1.3 Create monorepo directory structure: `/backend` and `/frontend` at project root
  - [x] 1.4 Create `.env.example` in `/backend` (PORT, MONGO_URI, JWT_SECRET, CLIENT_ORIGIN)
  - [x] 1.5 Create `.env.example` in `/frontend` (VITE_API_URL)
  - [x] 1.6 Add `.gitignore` entries for `.env` files and `node_modules`

- [x] 2. Backend: Database Connection and Server Entry Point
  - [x] 2.1 Create `backend/src/config/db.js` — connects to MongoDB via MONGO_URI, logs error and calls `process.exit(1)` on failure
  - [x] 2.2 Create `backend/src/index.js` — Express app setup, CORS from env var, JSON body parser, route mounting, global error handler, server listen on PORT

- [x] 3. Backend: Data Models
  - [x] 3.1 Create `backend/src/models/User.js` — Mongoose schema with name, email (unique), password (select: false), timestamps
  - [x] 3.2 Create `backend/src/models/Post.js` — Mongoose schema with title, description, userId (ref User), likes ([ObjectId]), timestamps

- [x] 4. Backend: Auth Middleware and Validator
  - [x] 4.1 Create `backend/src/middleware/auth.js` — verifies Bearer JWT, attaches `req.user.userId`, returns 401 on missing/invalid/expired token
  - [x] 4.2 Create `backend/src/middleware/validate.js` — runs express-validator result check, returns 400 with field errors if validation fails
  - [x] 4.3 Create `backend/src/validators/authValidators.js` — register and login validation chains
  - [x] 4.4 Create `backend/src/validators/postValidators.js` — post creation/update validation chains

- [x] 5. Backend: Auth Controller and Routes
  - [x] 5.1 Create `backend/src/controllers/authController.js` — `register` (bcrypt hash, 409 on duplicate, 201 + JWT) and `login` (bcrypt compare, 401 on mismatch, 200 + JWT)
  - [x] 5.2 Create `backend/src/routes/auth.js` — POST /api/auth/register, POST /api/auth/login with validators

- [x] 6. Backend: User Controller and Routes
  - [x] 6.1 Create `backend/src/controllers/userController.js` — `getProfile` returns name, email, createdAt (no password)
  - [x] 6.2 Create `backend/src/routes/user.js` — GET /api/user/profile behind auth middleware

- [x] 7. Backend: Post Controller and Routes
  - [x] 7.1 Create `backend/src/controllers/postController.js`:
    - `getAllPosts` — sorted by createdAt desc, populate userId with name/email
    - `createPost` — associates userId, records createdAt, returns 201
    - `updatePost` — owner check (403), not-found check (404), returns updated post
    - `deletePost` — owner check (403), not-found check (404), returns confirmation
    - `toggleLike` — add/remove userId from likes array, 404 if post not found
  - [x] 7.2 Create `backend/src/routes/posts.js` — all post routes with appropriate auth middleware and validators

- [x] 8. Backend: Consistent Response Helpers
  - [x] 8.1 Create `backend/src/utils/response.js` — `sendSuccess(res, data, status)` and `sendError(res, message, status)` helpers that enforce the `{ success, data/message }` envelope

- [x] 9. Frontend: Project Setup and API Client
  - [x] 9.1 Configure Tailwind CSS in `frontend/tailwind.config.js` and `frontend/src/index.css`
  - [x] 9.2 Create `frontend/src/api/client.js` — Axios instance with `baseURL: import.meta.env.VITE_API_URL`, request interceptor attaches Bearer token from localStorage, response interceptor extracts error messages

- [x] 10. Frontend: Auth Context and Session Persistence
  - [x] 10.1 Create `frontend/src/context/AuthContext.jsx` — provides `user`, `token`, `login()`, `logout()` via React context; on mount reads JWT from localStorage and restores session

- [x] 11. Frontend: Routing and Route Guards
  - [x] 11.1 Create `frontend/src/components/ProtectedRoute.jsx` — redirects to `/login` if no token
  - [x] 11.2 Create `frontend/src/components/PublicRoute.jsx` — redirects to `/dashboard` if authenticated
  - [x] 11.3 Configure `frontend/src/App.jsx` with React Router: register, login (PublicRoute), dashboard, create, edit (ProtectedRoute)

- [x] 12. Frontend: Navbar Component
  - [x] 12.1 Create `frontend/src/components/Navbar.jsx` — shows logout button when authenticated, hides it otherwise; responsive layout with Tailwind

- [x] 13. Frontend: Auth Pages (Register and Login)
  - [x] 13.1 Create `frontend/src/pages/Register.jsx` — form with name, email, password; inline validation; calls auth API; stores JWT via AuthContext; toast on success/error; loading state on button
  - [x] 13.2 Create `frontend/src/pages/Login.jsx` — form with email, password; inline validation; calls auth API; stores JWT via AuthContext; toast on success/error; loading state on button

- [x] 14. Frontend: Post Components and Pages
  - [x] 14.1 Create `frontend/src/components/PostCard.jsx` — displays title, description, author name/email, like count, like button; edit/delete buttons for owner; hover transitions and shadows
  - [x] 14.2 Create `frontend/src/pages/Dashboard.jsx` — fetches and displays all posts using PostCard; shows create post button
  - [x] 14.3 Create `frontend/src/pages/CreatePost.jsx` — form with title and description; inline validation; calls post API; toast on success/error; loading state
  - [x] 14.4 Create `frontend/src/pages/EditPost.jsx` — pre-fills form with existing post data; calls update API; toast on success/error; loading state

- [x] 15. Frontend: Toast Integration
  - [x] 15.1 Add `<Toaster />` from react-hot-toast to `App.jsx`
  - [x] 15.2 Ensure API client response interceptor calls `toast.error()` within 300ms of receiving an error response
  - [x] 15.3 Ensure all successful actions call `toast.success()` with a descriptive message

- [x] 16. Backend: Property-Based and Unit Tests
  - [x] 16.1 Set up Jest + Supertest + mongodb-memory-server in `/backend`
  - [x] 16.2 Install fast-check for property-based testing
  - [x] 16.3 Write unit tests for auth controller (register, login, duplicate email, wrong password)
  - [x] 16.4 Write unit tests for post controller (CRUD, 403 ownership, 404 not found, like toggle)
  - [x] 16.5 Write unit tests for auth middleware (valid token, missing token, expired token)
  - [x] 16.6 Write unit tests for validators (missing fields, short password, bad email)
  - [x] 16.7 Write property test P1: stored password is always a bcrypt hash (fast-check, 100 runs)
  - [x] 16.8 Write property test P2: invalid registration inputs always return 400 and create no user (fast-check, 100 runs)
  - [x] 16.9 Write property test P3: valid registration always returns a JWT with matching userId (fast-check, 100 runs)
  - [x] 16.10 Write property test P4: correct password → 200 + JWT; wrong password → 401 (fast-check, 100 runs)
  - [x] 16.11 Write property test P5: missing/invalid token on any protected endpoint → 401 (fast-check, 100 runs)
  - [x] 16.12 Write property test P8: profile response never contains password field (fast-check, 100 runs)
  - [x] 16.13 Write property test P9: created post appears in GET /api/posts with correct fields (fast-check, 100 runs)
  - [x] 16.14 Write property test P10: GET /api/posts always returns posts sorted by createdAt desc (fast-check, 100 runs)
  - [x] 16.15 Write property test P11: every post in list response has userId populated with name and email (fast-check, 100 runs)
  - [x] 16.16 Write property test P12: only owner can update/delete; non-owner always gets 403 (fast-check, 100 runs)
  - [x] 16.17 Write property test P13: non-existent ID on PUT/DELETE/like always returns 404 (fast-check, 100 runs)
  - [x] 16.18 Write property test P14: liking a post twice returns likes array to original state (fast-check, 100 runs)
  - [x] 16.19 Write property test P18: all API responses conform to the standard envelope (fast-check, 100 runs)

- [x] 17. Frontend: Component Tests
  - [x] 17.1 Set up Vitest + React Testing Library in `/frontend`
  - [x] 17.2 Install fast-check for frontend property-based testing
  - [x] 17.3 Write unit test for ProtectedRoute: unauthenticated renders redirect to /login
  - [x] 17.4 Write unit test for PublicRoute: authenticated renders redirect to /dashboard
  - [x] 17.5 Write unit test for Navbar: shows logout button when authenticated, hides when not
  - [x] 17.6 Write property test P6: after login/register JWT is in localStorage; after logout JWT is absent (fast-check, 100 runs)
  - [x] 17.7 Write property test P7: authenticated requests include Authorization Bearer header (fast-check, 100 runs)
  - [x] 17.8 Write property test P15: protected routes redirect without token; public routes redirect with token (fast-check, 100 runs)
  - [x] 17.9 Write property test P16: forms with empty required fields show errors and make no API call (fast-check, 100 runs)
  - [x] 17.10 Write property test P17: submit button is disabled during in-flight requests (fast-check, 100 runs)

- [x] 18. README and Final Polish
  - [x] 18.1 Create `README.md` at project root with overview, features, tech stack, local setup instructions, all API endpoints, env var documentation, and live demo placeholder
  - [x] 18.2 Verify all env vars are documented in both `.env.example` files
  - [x] 18.3 Run all tests and confirm they pass
  - [x] 18.4 Verify responsive layout renders correctly at 320px and 1920px viewport widths
