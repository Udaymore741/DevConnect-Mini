# Requirements Document

## Introduction

DevConnect Mini is a production-ready full-stack web application built on the MERN stack (MongoDB, Express.js, React.js, Node.js). It enables developers to register, authenticate, manage profiles, and publish project posts. Users can interact with posts via a like system and manage their content through a personalized dashboard. The platform is designed for deployment on Vercel (frontend) and Render/Railway (backend) with MongoDB Atlas as the database.

## Glossary

- **System**: The DevConnect Mini application as a whole
- **Auth_Service**: The backend authentication module handling registration, login, and token management
- **API_Server**: The Node.js/Express.js backend server
- **JWT**: JSON Web Token used for stateless authentication
- **Post**: A developer-created entry containing a title and description, representing a project or update
- **User**: A registered account holder on the platform
- **Dashboard**: The authenticated user's personalized home page showing their posts and feed
- **Like**: A toggle action a User performs on a Post to express interest
- **Protected_Route**: A frontend route or backend endpoint accessible only to authenticated users
- **Token**: A JWT issued upon successful login, used to authorize subsequent requests
- **Validator**: The input validation logic applied to form submissions and API request bodies
- **Auth_Middleware**: Backend middleware that verifies the JWT on protected endpoints
- **Post_Controller**: The backend module handling CRUD operations for Posts
- **Auth_Controller**: The backend module handling registration and login logic
- **User_Controller**: The backend module handling user profile retrieval
- **Frontend_Router**: The React Router configuration managing client-side navigation
- **Toast_Service**: The frontend notification system displaying success and error messages
- **API_Client**: The Axios-based frontend service layer for communicating with the API_Server

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a new developer, I want to register an account with my name, email, and password, so that I can access the DevConnect Mini platform.

#### Acceptance Criteria

1. WHEN a registration request is received with a valid name, email, and password, THE Auth_Controller SHALL create a new User record with the password hashed using bcrypt before saving to the database.
2. WHEN a registration request is received with an email that already exists in the database, THE Auth_Controller SHALL return a 409 HTTP status with a JSON error message indicating the email is already in use.
3. WHEN a registration request is received with a missing name, email, or password field, THE Validator SHALL return a 400 HTTP status with a JSON error message identifying the missing fields.
4. WHEN a registration request is received with a password shorter than 8 characters, THE Validator SHALL return a 400 HTTP status with a JSON error message specifying the minimum password length.
5. WHEN a registration request is received with an invalid email format, THE Validator SHALL return a 400 HTTP status with a JSON error message indicating the email format is invalid.
6. WHEN a User is successfully registered, THE Auth_Controller SHALL return a 201 HTTP status with a JSON response containing the new User's name, email, and a signed JWT.

---

### Requirement 2: User Login

**User Story:** As a registered developer, I want to log in with my email and password, so that I can access my account and protected features.

#### Acceptance Criteria

1. WHEN a login request is received with a valid email and correct password, THE Auth_Controller SHALL return a 200 HTTP status with a JSON response containing the User's name, email, and a signed JWT.
2. WHEN a login request is received with an email that does not exist in the database, THE Auth_Controller SHALL return a 401 HTTP status with a JSON error message indicating invalid credentials.
3. WHEN a login request is received with an incorrect password, THE Auth_Controller SHALL return a 401 HTTP status with a JSON error message indicating invalid credentials.
4. WHEN a login request is received with a missing email or password field, THE Validator SHALL return a 400 HTTP status with a JSON error message identifying the missing fields.
5. THE Auth_Controller SHALL compare the submitted password against the stored bcrypt hash using a constant-time comparison function before granting access.

---

### Requirement 3: JWT Authentication and Session Persistence

**User Story:** As a logged-in developer, I want my session to persist across page refreshes, so that I do not have to log in repeatedly during a session.

#### Acceptance Criteria

1. WHEN a User successfully logs in or registers, THE Frontend_Router SHALL store the returned JWT in localStorage under a defined key.
2. WHEN the application loads, THE System SHALL read the JWT from localStorage and restore the authenticated session state if a valid token is present.
3. WHEN a User logs out, THE System SHALL remove the JWT from localStorage and redirect the User to the login page.
4. WHILE a User is authenticated, THE API_Client SHALL attach the JWT as a Bearer token in the Authorization header of every request to a Protected_Route.
5. WHEN a request to a Protected_Route is received without a JWT, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message.
6. WHEN a request to a Protected_Route is received with an expired or invalid JWT, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message indicating the token is invalid.

---

### Requirement 4: User Profile

**User Story:** As an authenticated developer, I want to view my profile information, so that I can confirm my account details.

#### Acceptance Criteria

1. WHEN an authenticated GET request is received at `/api/user/profile`, THE User_Controller SHALL return a 200 HTTP status with a JSON response containing the User's name, email, and account creation date, excluding the password field.
2. WHEN an unauthenticated GET request is received at `/api/user/profile`, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message before the User_Controller is invoked.

---

### Requirement 5: Post Creation

**User Story:** As an authenticated developer, I want to create a post describing my project, so that other developers can discover my work.

#### Acceptance Criteria

1. WHEN an authenticated POST request is received at `/api/posts` with a valid title and description, THE Post_Controller SHALL create a new Post record associated with the authenticated User's ID and return a 201 HTTP status with the created Post as JSON.
2. WHEN a POST request is received at `/api/posts` with a missing title or description, THE Validator SHALL return a 400 HTTP status with a JSON error message identifying the missing fields.
3. WHEN an unauthenticated POST request is received at `/api/posts`, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message.
4. THE Post_Controller SHALL record the creation timestamp on each Post at the time of creation.

---

### Requirement 6: Post Retrieval

**User Story:** As a developer, I want to view all posts on the platform, so that I can discover projects from other developers.

#### Acceptance Criteria

1. WHEN a GET request is received at `/api/posts`, THE Post_Controller SHALL return a 200 HTTP status with a JSON array of all Posts sorted by creation date in descending order.
2. THE Post_Controller SHALL populate each Post in the response with the associated User's name and email.
3. WHEN no Posts exist in the database, THE Post_Controller SHALL return a 200 HTTP status with an empty JSON array.

---

### Requirement 7: Post Update

**User Story:** As an authenticated developer, I want to edit my own posts, so that I can keep my project information current.

#### Acceptance Criteria

1. WHEN an authenticated PUT request is received at `/api/posts/:id` and the authenticated User is the owner of the Post, THE Post_Controller SHALL update the Post's title and/or description and return a 200 HTTP status with the updated Post as JSON.
2. WHEN an authenticated PUT request is received at `/api/posts/:id` and the authenticated User is not the owner of the Post, THE Post_Controller SHALL return a 403 HTTP status with a JSON error message indicating insufficient permissions.
3. WHEN a PUT request is received at `/api/posts/:id` with a Post ID that does not exist, THE Post_Controller SHALL return a 404 HTTP status with a JSON error message.
4. WHEN an unauthenticated PUT request is received at `/api/posts/:id`, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message.

---

### Requirement 8: Post Deletion

**User Story:** As an authenticated developer, I want to delete my own posts, so that I can remove content I no longer want to share.

#### Acceptance Criteria

1. WHEN an authenticated DELETE request is received at `/api/posts/:id` and the authenticated User is the owner of the Post, THE Post_Controller SHALL delete the Post and return a 200 HTTP status with a JSON confirmation message.
2. WHEN an authenticated DELETE request is received at `/api/posts/:id` and the authenticated User is not the owner of the Post, THE Post_Controller SHALL return a 403 HTTP status with a JSON error message indicating insufficient permissions.
3. WHEN a DELETE request is received at `/api/posts/:id` with a Post ID that does not exist, THE Post_Controller SHALL return a 404 HTTP status with a JSON error message.
4. WHEN an unauthenticated DELETE request is received at `/api/posts/:id`, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message.

---

### Requirement 9: Like System

**User Story:** As an authenticated developer, I want to like and unlike posts, so that I can express interest in projects I find valuable.

#### Acceptance Criteria

1. WHEN an authenticated POST request is received at `/api/posts/:id/like` and the authenticated User's ID is not in the Post's likes array, THE Post_Controller SHALL add the User's ID to the likes array and return a 200 HTTP status with the updated Post as JSON.
2. WHEN an authenticated POST request is received at `/api/posts/:id/like` and the authenticated User's ID is already in the Post's likes array, THE Post_Controller SHALL remove the User's ID from the likes array and return a 200 HTTP status with the updated Post as JSON.
3. WHEN an unauthenticated POST request is received at `/api/posts/:id/like`, THE Auth_Middleware SHALL return a 401 HTTP status with a JSON error message.
4. WHEN a like request is received for a Post ID that does not exist, THE Post_Controller SHALL return a 404 HTTP status with a JSON error message.

---

### Requirement 10: Frontend Protected Routes

**User Story:** As a developer, I want unauthenticated users to be redirected to the login page when accessing protected pages, so that private content remains secure.

#### Acceptance Criteria

1. WHEN an unauthenticated User navigates to the Dashboard, Create Post, or Edit Post pages, THE Frontend_Router SHALL redirect the User to the login page.
2. WHEN an authenticated User navigates to the login or signup pages, THE Frontend_Router SHALL redirect the User to the Dashboard.
3. WHILE a User is authenticated, THE Frontend_Router SHALL render the Navbar with logout functionality visible.

---

### Requirement 11: Form Validation and Error Handling UI

**User Story:** As a developer, I want to see clear validation errors and feedback on forms, so that I can correct mistakes before submitting.

#### Acceptance Criteria

1. WHEN a form is submitted with empty required fields, THE System SHALL display an inline error message adjacent to each invalid field before sending a request to the API_Server.
2. WHEN the API_Server returns an error response, THE Toast_Service SHALL display an error notification with the message from the API response within 300ms of receiving the response.
3. WHEN an API request is in progress, THE System SHALL display a loading indicator on the submit button and disable the button to prevent duplicate submissions.
4. WHEN an API request completes successfully, THE Toast_Service SHALL display a success notification describing the completed action.

---

### Requirement 12: Responsive UI

**User Story:** As a developer, I want the application to be usable on both desktop and mobile devices, so that I can access it from any device.

#### Acceptance Criteria

1. THE System SHALL render all pages with a layout that adapts to viewport widths from 320px to 1920px without horizontal scrolling.
2. THE System SHALL apply Tailwind CSS utility classes to implement responsive breakpoints for the Navbar, Post Card grid, and form layouts.
3. THE System SHALL apply hover transitions and shadow effects to interactive elements including Post Cards and buttons.

---

### Requirement 13: Environment Configuration and Deployment

**User Story:** As a developer deploying the application, I want all sensitive values managed via environment variables, so that the application can be deployed securely across environments.

#### Acceptance Criteria

1. THE API_Server SHALL read the server port, MongoDB connection string, and JWT secret exclusively from environment variables and SHALL NOT contain hardcoded values for these settings.
2. THE API_Server SHALL enable CORS with an origin value read from an environment variable, allowing the deployed frontend origin to make cross-origin requests.
3. THE API_Client SHALL read the backend API base URL from a Vite environment variable (`VITE_API_URL`) and SHALL NOT contain hardcoded URLs.
4. WHEN the MongoDB connection fails on startup, THE API_Server SHALL log a descriptive error message and exit the process with a non-zero exit code.
5. THE System SHALL include a `.env.example` file in both the backend and frontend directories listing all required environment variable keys without values.

---

### Requirement 14: Consistent API Response Format

**User Story:** As a frontend developer, I want all API responses to follow a consistent JSON structure, so that the API_Client can handle responses predictably.

#### Acceptance Criteria

1. THE API_Server SHALL return all success responses as JSON objects containing at minimum a `success: true` field and a `data` field holding the response payload.
2. THE API_Server SHALL return all error responses as JSON objects containing a `success: false` field and a `message` field with a human-readable error description.
3. THE API_Server SHALL set the `Content-Type` response header to `application/json` for all API responses.

---

### Requirement 15: README Documentation

**User Story:** As a developer or evaluator, I want a comprehensive README, so that I can set up, run, and understand the project without additional guidance.

#### Acceptance Criteria

1. THE System SHALL include a `README.md` at the project root containing a project overview, feature list, tech stack, local setup instructions, all API endpoint descriptions, and a placeholder for the live demo link.
2. THE README SHALL document all required environment variables for both the backend and frontend with descriptions of each variable's purpose.
