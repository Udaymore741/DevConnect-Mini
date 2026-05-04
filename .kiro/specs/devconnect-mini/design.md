# Design Document: DevConnect Mini

## Overview

DevConnect Mini is a full-stack MERN application (MongoDB, Express.js, React.js, Node.js) that lets developers register, authenticate, manage profiles, and publish project posts with a like system. The backend exposes a REST API secured with JWT; the frontend is a React SPA using React Router, Axios, and Tailwind CSS.

Deployment targets:
- Frontend: Vercel
- Backend: Render or Railway
- Database: MongoDB Atlas

All sensitive configuration is managed via environment variables. The API follows a consistent JSON response envelope (`{ success, data }` / `{ success, message }`).

---

## Architecture

```mermaid
graph TD
    subgraph Frontend [React SPA - Vercel]
        FR[Frontend Router]
        AC[Auth Context]
        API_C[API Client - Axios]
        UI[Pages & Components]
    end

    subgraph Backend [Express API - Render/Railway]
        MW[Auth Middleware]
        AUTH[Auth Controller]
        POST[Post Controller]
        USER[User Controller]
        VAL[Validator]
    end

    subgraph DB [MongoDB Atlas]
        UM[(Users)]
        PM[(Posts)]
    end

    UI --> FR
    FR --> AC
    AC --> API_C
    API_C -->|HTTP + Bearer JWT| MW
    MW --> AUTH
    MW --> POST
    MW --> USER
    AUTH --> UM
    POST --> PM
    USER --> UM
```

### Request Lifecycle

1. React component triggers an action (form submit, button click).
2. API_Client attaches the JWT Bearer token from localStorage and sends the request.
3. Auth_Middleware validates the JWT on protected routes; returns 401 on failure.
4. The appropriate controller processes the request, interacts with MongoDB via Mongoose, and returns a response in the standard envelope.
5. The frontend handles the response: updates state, shows a toast, or redirects.

---

## Components and Interfaces

### Backend

#### Auth Controller (`/api/auth`)
| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/auth/register` | POST | No | Register new user |
| `/api/auth/login` | POST | No | Login, returns JWT |

#### User Controller (`/api/user`)
| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/user/profile` | GET | Yes | Return profile (no password) |

#### Post Controller (`/api/posts`)
| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/posts` | GET | No | All posts, sorted desc |
| `/api/posts` | POST | Yes | Create post |
| `/api/posts/:id` | PUT | Yes | Update post (owner only) |
| `/api/posts/:id` | DELETE | Yes | Delete post (owner only) |
| `/api/posts/:id/like` | POST | Yes | Toggle like |

#### Auth Middleware
- Reads `Authorization: Bearer <token>` header.
- Verifies JWT with `JWT_SECRET`.
- Attaches decoded `userId` to `req.user`.
- Returns `401` on missing, expired, or invalid token.

#### Validator
- Uses `express-validator` to validate request bodies.
- Returns `400` with field-level error messages on failure.

### Frontend

#### Pages
| Page | Route | Auth Required |
|---|---|---|
| Register | `/register` | No (redirect if authed) |
| Login | `/login` | No (redirect if authed) |
| Dashboard | `/dashboard` | Yes |
| Create Post | `/posts/create` | Yes |
| Edit Post | `/posts/:id/edit` | Yes |

#### Key Components
- `ProtectedRoute` — wraps routes requiring auth; redirects to `/login` if no token.
- `PublicRoute` — wraps login/register; redirects to `/dashboard` if already authed.
- `Navbar` — shows logout button when authenticated.
- `PostCard` — displays post with like button, edit/delete for owner.
- `Toast` — notification via `react-hot-toast` or similar.

#### API Client
- Axios instance with `baseURL` from `VITE_API_URL`.
- Request interceptor attaches `Authorization: Bearer <token>` from localStorage.
- Response interceptor surfaces error messages to the Toast_Service.

#### Auth Context
- Provides `user`, `token`, `login()`, `logout()` to the component tree.
- On mount, reads JWT from localStorage and restores session.

---

## Data Models

### User

```js
{
  _id: ObjectId,
  name: String,          // required
  email: String,         // required, unique, lowercase
  password: String,      // required, bcrypt hash, never returned in responses
  createdAt: Date,       // auto via timestamps
  updatedAt: Date        // auto via timestamps
}
```

Mongoose schema options: `{ timestamps: true }`. Password field uses `select: false` to prevent accidental exposure.

### Post

```js
{
  _id: ObjectId,
  title: String,         // required
  description: String,   // required
  userId: ObjectId,      // ref: 'User', required
  likes: [ObjectId],     // array of User _ids, default []
  createdAt: Date,       // auto via timestamps
  updatedAt: Date        // auto via timestamps
}
```

Mongoose schema options: `{ timestamps: true }`. `GET /api/posts` populates `userId` with `name` and `email` only.

### JWT Payload

```js
{
  userId: String,   // User._id as string
  iat: Number,
  exp: Number       // 7d expiry recommended
}
```

### API Response Envelope

Success:
```json
{ "success": true, "data": { ... } }
```

Error:
```json
{ "success": false, "message": "Human-readable error" }
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Passwords are always stored as bcrypt hashes

*For any* valid registration input, the password stored in the database must be a bcrypt hash and must never equal the plaintext password submitted.

**Validates: Requirements 1.1**

---

### Property 2: Registration input validation rejects invalid inputs

*For any* registration request that is missing a required field (name, email, or password), has a password shorter than 8 characters, or has a malformed email, the API must return a 400 status and the user must not be created in the database.

**Validates: Requirements 1.3, 1.4, 1.5**

---

### Property 3: Successful registration returns a verifiable JWT

*For any* valid registration input, the 201 response must contain a JWT that, when decoded with the correct secret, yields a `userId` matching the newly created user's `_id`.

**Validates: Requirements 1.6**

---

### Property 4: Login round-trip — register then login returns equivalent JWT payload

*For any* registered user, logging in with the correct credentials must return a 200 response containing a JWT whose decoded `userId` matches the user's `_id`. Logging in with any other password must return 401.

**Validates: Requirements 2.1, 2.2, 2.3**

---

### Property 5: Auth middleware rejects all requests without a valid token

*For any* protected endpoint, a request with no token, an expired token, or a malformed token must receive a 401 response, and the controller must not be invoked.

**Validates: Requirements 3.5, 3.6, 4.2, 5.3, 7.4, 8.4, 9.3**

---

### Property 6: JWT is stored and restored from localStorage

*For any* successful login or registration, the JWT must be present in localStorage immediately after the response is handled. After a logout, the JWT must be absent from localStorage and the auth context must reflect an unauthenticated state.

**Validates: Requirements 3.1, 3.2, 3.3**

---

### Property 7: API_Client attaches Bearer token on authenticated requests

*For any* request made while the user is authenticated, the outgoing HTTP request must include an `Authorization: Bearer <token>` header matching the token in localStorage.

**Validates: Requirements 3.4**

---

### Property 8: Profile response never exposes the password field

*For any* authenticated user, the GET /api/user/profile response must contain `name`, `email`, and `createdAt`, and must not contain a `password` field.

**Validates: Requirements 4.1**

---

### Property 9: Post creation round-trip

*For any* valid post creation request by an authenticated user, the created post must be retrievable via GET /api/posts, contain the submitted title and description, reference the correct userId, and have a valid `createdAt` timestamp.

**Validates: Requirements 5.1, 5.4**

---

### Property 10: Post list is always sorted descending by createdAt

*For any* set of posts in the database (including the empty set), GET /api/posts must return a 200 response with posts ordered so that each post's `createdAt` is greater than or equal to the next post's `createdAt`.

**Validates: Requirements 6.1, 6.3**

---

### Property 11: Post list populates author name and email

*For any* post returned by GET /api/posts, the `userId` field must be populated with at least `name` and `email` and must not be a bare ObjectId string.

**Validates: Requirements 6.2**

---

### Property 12: Only the post owner can update or delete

*For any* post and any authenticated user who is not the post's owner, a PUT or DELETE request to that post must return 403. For the owner, the same request must succeed (200).

**Validates: Requirements 7.1, 7.2, 8.1, 8.2**

---

### Property 13: Non-existent resource requests return 404

*For any* PUT, DELETE, or like request targeting a post ID that does not exist in the database, the response must be 404.

**Validates: Requirements 7.3, 8.3, 9.4**

---

### Property 14: Like toggle is a round-trip operation

*For any* post and authenticated user, calling the like endpoint twice in succession must leave the likes array in its original state (like then unlike = no net change). Calling it once must add the user's ID if absent, or remove it if present.

**Validates: Requirements 9.1, 9.2**

---

### Property 15: Protected routes redirect unauthenticated users

*For any* protected frontend route (Dashboard, Create Post, Edit Post), rendering without an auth token must result in a redirect to `/login`. For any public-only route (login, register), rendering with a valid auth token must result in a redirect to `/dashboard`.

**Validates: Requirements 10.1, 10.2**

---

### Property 16: Form validation prevents empty-field submissions

*For any* form with one or more empty required fields, submitting the form must display inline error messages and must not dispatch an API request.

**Validates: Requirements 11.1**

---

### Property 17: Submit button is disabled during in-flight requests

*For any* form submission that triggers an API request, the submit button must be disabled and show a loading indicator for the entire duration of the pending request.

**Validates: Requirements 11.3**

---

### Property 18: All API responses conform to the standard envelope

*For any* API endpoint, every success response must be a JSON object with `success: true` and a `data` field; every error response must be a JSON object with `success: false` and a `message` field; and every response must carry `Content-Type: application/json`.

**Validates: Requirements 14.1, 14.2, 14.3**

---

## Error Handling

### Backend

| Scenario | HTTP Status | Response |
|---|---|---|
| Missing/invalid request fields | 400 | `{ success: false, message: "..." }` |
| Invalid credentials | 401 | `{ success: false, message: "Invalid credentials" }` |
| Missing/expired/invalid JWT | 401 | `{ success: false, message: "Unauthorized" }` |
| Not post owner | 403 | `{ success: false, message: "Forbidden" }` |
| Resource not found | 404 | `{ success: false, message: "Not found" }` |
| Duplicate email | 409 | `{ success: false, message: "Email already in use" }` |
| Unhandled server error | 500 | `{ success: false, message: "Internal server error" }` |

- A global Express error handler catches unhandled errors and returns 500.
- MongoDB connection failure on startup logs the error and calls `process.exit(1)`.
- Mongoose `CastError` (invalid ObjectId) is caught and mapped to 404.

### Frontend

- Axios response interceptor extracts `error.response.data.message` and passes it to the Toast_Service.
- If the error has no response (network failure), a generic "Network error" toast is shown.
- 401 responses from protected endpoints trigger logout and redirect to `/login`.
- Form-level validation runs synchronously before any API call; errors are displayed inline.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:
- Unit tests cover specific examples, integration points, and edge cases.
- Property-based tests verify universal correctness across randomized inputs.

### Unit Tests

Focus areas:
- Auth controller: registration success, duplicate email (409), login success, wrong password (401).
- Post controller: CRUD happy paths, 403 ownership checks, 404 for missing IDs.
- Like endpoint: add like, remove like (toggle).
- Auth middleware: valid token passes, missing token returns 401, expired token returns 401.
- Validator: missing fields return 400, short password returns 400, bad email returns 400.
- Frontend ProtectedRoute: redirects unauthenticated users.
- Frontend PublicRoute: redirects authenticated users.
- API response envelope: all responses include correct `success` field and `Content-Type`.

### Property-Based Tests

Library: **fast-check** (JavaScript/TypeScript, works with Jest/Vitest).

Each property test must run a minimum of **100 iterations**.

Each test must include a comment in the format:
`// Feature: devconnect-mini, Property <N>: <property_text>`

| Property | Test Description |
|---|---|
| P1 | For any valid user input, stored password is a bcrypt hash |
| P2 | For any invalid registration input, response is 400 and no user is created |
| P3 | For any valid registration, decoded JWT userId matches created user |
| P4 | For any registered user, correct password → 200 + JWT; wrong password → 401 |
| P5 | For any protected endpoint, missing/invalid token → 401 |
| P6 | For any login/register, JWT is in localStorage; after logout, JWT is absent |
| P7 | For any authenticated request, Authorization header contains Bearer token |
| P8 | For any profile response, password field is absent |
| P9 | For any created post, it appears in GET /api/posts with correct fields |
| P10 | For any set of posts, GET /api/posts returns them sorted by createdAt desc |
| P11 | For any post in list response, userId is populated with name and email |
| P12 | For any post, only owner can update/delete; non-owner gets 403 |
| P13 | For any non-existent ID, PUT/DELETE/like returns 404 |
| P14 | For any post, liking twice returns likes array to original state |
| P15 | For any protected route without token, redirect to /login; with token on public route, redirect to /dashboard |
| P16 | For any form with empty required fields, no API call is made |
| P17 | For any in-flight request, submit button is disabled |
| P18 | For any API response, envelope contains correct success field and Content-Type |

### Test Configuration

```js
// fast-check configuration
fc.configureGlobal({ numRuns: 100 });
```

### Integration Tests

- Use `supertest` + an in-memory MongoDB (`mongodb-memory-server`) for backend integration tests.
- Test the full request lifecycle: middleware → controller → database → response.
- Cover all HTTP status codes documented in the Error Handling section.
