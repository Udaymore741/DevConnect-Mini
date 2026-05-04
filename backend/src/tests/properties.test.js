// Feature: devconnect-mini — Property-Based Tests
process.env.JWT_SECRET = 'test-secret';

require('./setup');

const fc = require('fast-check');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const app = require('../index');

fc.configureGlobal({ numRuns: 10 });

// Generate a unique valid email
function uniqueEmail() {
  return fc.string({ minLength: 3, maxLength: 10 }).map(
    (s) => `${s.replace(/[^a-z0-9]/gi, 'a')}_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`
  );
}

// Register a user and return token
async function registerUser(name = 'Test', email = null, password = 'password123') {
  const e = email || `u_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`;
  const res = await request(app).post('/api/auth/register').send({ name, email: e, password });
  return { token: res.body.data?.token, email: e, name, password };
}

// ── P1 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 1: stored password is always a bcrypt hash
it('P1: stored password is always a bcrypt hash', async () => {
  await fc.assert(
    fc.asyncProperty(fc.string({ minLength: 8, maxLength: 20 }), async (password) => {
      const email = `p1_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'HashTest', email, password });

      const user = await User.findOne({ email }).select('+password');
      // Must be a valid bcrypt hash (getRounds throws if not)
      const rounds = bcrypt.getRounds(user.password);
      expect(typeof rounds).toBe('number');
      // Must not store plaintext
      expect(user.password).not.toBe(password);
    }),
    { numRuns: 10 }
  );
});

// ── P2 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 2: invalid registration inputs always return 400 and create no user
it('P2: invalid registration inputs always return 400 and create no user', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constantFrom(
        // Missing name
        { email: 'valid@test.com', password: 'password123' },
        // Missing email
        { name: 'Alice', password: 'password123' },
        // Missing password
        { name: 'Alice', email: 'valid@test.com' },
        // Password too short (< 8 chars)
        { name: 'Alice', email: 'valid@test.com', password: 'short' },
        // Bad email format
        { name: 'Alice', email: 'not-an-email', password: 'password123' },
        // Empty name
        { name: '', email: 'valid@test.com', password: 'password123' },
        // Empty email
        { name: 'Alice', email: '', password: 'password123' }
      ),
      async (payload) => {
        const countBefore = await User.countDocuments();
        const res = await request(app).post('/api/auth/register').send(payload);
        const countAfter = await User.countDocuments();

        expect(res.status).toBe(400);
        expect(countAfter).toBe(countBefore);
      }
    ),
    { numRuns: 7 }
  );
});

// ── P3 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 3: valid registration always returns a JWT with matching userId
it('P3: valid registration always returns a JWT with matching userId', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim().length > 0),
      fc.string({ minLength: 8, maxLength: 20 }),
      uniqueEmail(),
      async (name, password, email) => {
        const res = await request(app)
          .post('/api/auth/register')
          .send({ name, email, password });

        expect(res.status).toBe(201);
        const token = res.body.data?.token;
        expect(typeof token).toBe('string');

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findOne({ email });
        expect(decoded.userId).toBe(user._id.toString());
      }
    ),
    { numRuns: 10 }
  );
});

// ── P4 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 4: correct password → 200 + JWT; wrong password → 401
it('P4: correct password → 200 + JWT; wrong password → 401', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string({ minLength: 8, maxLength: 20 }),
      async (password) => {
        const email = `p4_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`;
        await request(app)
          .post('/api/auth/register')
          .send({ name: 'LoginTest', email, password });

        // Correct password → 200 + token
        const correctRes = await request(app)
          .post('/api/auth/login')
          .send({ email, password });
        expect(correctRes.status).toBe(200);
        expect(typeof correctRes.body.data?.token).toBe('string');

        // Wrong password → 401
        const wrongRes = await request(app)
          .post('/api/auth/login')
          .send({ email, password: password + 'X' });
        expect(wrongRes.status).toBe(401);
      }
    ),
    { numRuns: 10 }
  );
});

// ── P5 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 5: missing/invalid token on any protected endpoint → 401
it('P5: missing/invalid token on any protected endpoint → 401', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constantFrom(
        { method: 'get', path: '/api/user/profile', body: null },
        { method: 'post', path: '/api/posts', body: { title: 'T', description: 'D' } },
        { method: 'put', path: '/api/posts/507f1f77bcf86cd799439011', body: { title: 'T', description: 'D' } },
        { method: 'delete', path: '/api/posts/507f1f77bcf86cd799439011', body: null }
      ),
      async (endpoint) => {
        // No token
        let req = request(app)[endpoint.method](endpoint.path);
        if (endpoint.body) req = req.send(endpoint.body);
        const noTokenRes = await req;
        expect(noTokenRes.status).toBe(401);

        // Random string token
        let req2 = request(app)[endpoint.method](endpoint.path)
          .set('Authorization', 'Bearer thisisnotavalidtoken');
        if (endpoint.body) req2 = req2.send(endpoint.body);
        const badTokenRes = await req2;
        expect(badTokenRes.status).toBe(401);
      }
    ),
    { numRuns: 4 }
  );
});

// ── P8 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 8: profile response never contains password field
it('P8: profile response never contains password field', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const { token } = await registerUser();
        const res = await request(app)
          .get('/api/user/profile')
          .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);

        // Check no password at any level of the response body
        const bodyStr = JSON.stringify(res.body);
        const parsed = JSON.parse(bodyStr);

        function hasPassword(obj) {
          if (typeof obj !== 'object' || obj === null) return false;
          if ('password' in obj) return true;
          return Object.values(obj).some(hasPassword);
        }

        expect(hasPassword(parsed)).toBe(false);
      }
    ),
    { numRuns: 3 }
  );
});

// ── P9 ────────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 9: created post appears in GET /api/posts with correct fields
it('P9: created post appears in GET /api/posts with correct fields', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
      fc.string({ minLength: 1, maxLength: 200 }).filter((s) => s.trim().length > 0),
      async (title, description) => {
        const { token } = await registerUser();

        const createRes = await request(app)
          .post('/api/posts')
          .set('Authorization', `Bearer ${token}`)
          .send({ title, description });

        expect(createRes.status).toBe(201);
        const createdId = createRes.body.data._id;

        const listRes = await request(app).get('/api/posts');
        expect(listRes.status).toBe(200);

        const found = listRes.body.data.find((p) => p._id === createdId);
        expect(found).toBeDefined();
        expect(found.title).toBe(title.trim());
        expect(found.description).toBe(description.trim());
        expect(typeof found.userId).toBe('object');
        expect(found.userId).not.toBeNull();
        expect(typeof found.userId.name).toBe('string');
        expect(typeof found.userId.email).toBe('string');
      }
    ),
    { numRuns: 10 }
  );
});

// ── P10 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 10: GET /api/posts always returns posts sorted by createdAt desc
it('P10: GET /api/posts always returns posts sorted by createdAt desc', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.integer({ min: 2, max: 5 }),
      async (count) => {
        const { token } = await registerUser();

        for (let i = 0; i < count; i++) {
          await request(app)
            .post('/api/posts')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: `Post ${i}`, description: `Description ${i}` });
        }

        const res = await request(app).get('/api/posts');
        expect(res.status).toBe(200);

        const posts = res.body.data;
        for (let i = 0; i < posts.length - 1; i++) {
          const curr = new Date(posts[i].createdAt).getTime();
          const next = new Date(posts[i + 1].createdAt).getTime();
          expect(curr).toBeGreaterThanOrEqual(next);
        }
      }
    ),
    { numRuns: 10 }
  );
});

// ── P11 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 11: every post in list response has userId populated with name and email
it('P11: every post in list response has userId populated with name and email', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const { token } = await registerUser();

        await request(app)
          .post('/api/posts')
          .set('Authorization', `Bearer ${token}`)
          .send({ title: 'Populated Post', description: 'Check population' });

        const res = await request(app).get('/api/posts');
        expect(res.status).toBe(200);

        for (const post of res.body.data) {
          expect(typeof post.userId).toBe('object');
          expect(post.userId).not.toBeNull();
          expect(typeof post.userId.name).toBe('string');
          expect(typeof post.userId.email).toBe('string');
          // Must not be a bare ObjectId string
          expect(typeof post.userId).not.toBe('string');
        }
      }
    ),
    { numRuns: 3 }
  );
});

// ── P12 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 12: only owner can update/delete; non-owner always gets 403
it('P12: only owner can update/delete; non-owner always gets 403', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const owner = await registerUser('Owner');
        const other = await registerUser('Other');

        const createRes = await request(app)
          .post('/api/posts')
          .set('Authorization', `Bearer ${owner.token}`)
          .send({ title: 'Owner Post', description: 'Only owner can edit' });

        expect(createRes.status).toBe(201);
        const postId = createRes.body.data._id;

        // Non-owner PUT → 403
        const putOtherRes = await request(app)
          .put(`/api/posts/${postId}`)
          .set('Authorization', `Bearer ${other.token}`)
          .send({ title: 'Hacked', description: 'Hacked' });
        expect(putOtherRes.status).toBe(403);

        // Non-owner DELETE → 403
        const delOtherRes = await request(app)
          .delete(`/api/posts/${postId}`)
          .set('Authorization', `Bearer ${other.token}`);
        expect(delOtherRes.status).toBe(403);

        // Owner PUT → 200
        const putOwnerRes = await request(app)
          .put(`/api/posts/${postId}`)
          .set('Authorization', `Bearer ${owner.token}`)
          .send({ title: 'Updated', description: 'Updated desc' });
        expect(putOwnerRes.status).toBe(200);

        // Owner DELETE → 200
        const delOwnerRes = await request(app)
          .delete(`/api/posts/${postId}`)
          .set('Authorization', `Bearer ${owner.token}`);
        expect(delOwnerRes.status).toBe(200);
      }
    ),
    { numRuns: 3 }
  );
});

// ── P13 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 13: non-existent ID on PUT/DELETE/like always returns 404
it('P13: non-existent ID on PUT/DELETE/like always returns 404', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const { token } = await registerUser();
        const nonExistentId = new mongoose.Types.ObjectId().toString();

        const putRes = await request(app)
          .put(`/api/posts/${nonExistentId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({ title: 'T', description: 'D' });
        expect(putRes.status).toBe(404);

        const delRes = await request(app)
          .delete(`/api/posts/${nonExistentId}`)
          .set('Authorization', `Bearer ${token}`);
        expect(delRes.status).toBe(404);

        const likeRes = await request(app)
          .post(`/api/posts/${nonExistentId}/like`)
          .set('Authorization', `Bearer ${token}`);
        expect(likeRes.status).toBe(404);
      }
    ),
    { numRuns: 3 }
  );
});

// ── P14 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 14: liking a post twice returns likes array to original state
it('P14: liking a post twice returns likes array to original state', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const owner = await registerUser('Owner');
        const other = await registerUser('Other');

        const createRes = await request(app)
          .post('/api/posts')
          .set('Authorization', `Bearer ${owner.token}`)
          .send({ title: 'Like Test Post', description: 'Toggle likes' });

        expect(createRes.status).toBe(201);
        const postId = createRes.body.data._id;
        const initialLikes = createRes.body.data.likes.length;

        // First like → should add
        const like1Res = await request(app)
          .post(`/api/posts/${postId}/like`)
          .set('Authorization', `Bearer ${other.token}`);
        expect(like1Res.status).toBe(200);
        expect(like1Res.body.data.likes.length).toBe(initialLikes + 1);

        // Second like → should remove (toggle back)
        const like2Res = await request(app)
          .post(`/api/posts/${postId}/like`)
          .set('Authorization', `Bearer ${other.token}`);
        expect(like2Res.status).toBe(200);
        expect(like2Res.body.data.likes.length).toBe(initialLikes);
      }
    ),
    { numRuns: 3 }
  );
});

// ── P18 ───────────────────────────────────────────────────────────────────────

// Feature: devconnect-mini, Property 18: all API responses conform to the standard envelope
it('P18: all API responses conform to the standard envelope', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.constant(null),
      async () => {
        const email = `p18_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`;

        // Register
        const regRes = await request(app)
          .post('/api/auth/register')
          .send({ name: 'EnvTest', email, password: 'password123' });
        expect(typeof regRes.body.success).toBe('boolean');
        expect(regRes.headers['content-type']).toMatch(/application\/json/);
        if (regRes.body.success) {
          expect(regRes.body).toHaveProperty('data');
        } else {
          expect(regRes.body).toHaveProperty('message');
        }

        // Login
        const loginRes = await request(app)
          .post('/api/auth/login')
          .send({ email, password: 'password123' });
        expect(typeof loginRes.body.success).toBe('boolean');
        expect(loginRes.headers['content-type']).toMatch(/application\/json/);
        if (loginRes.body.success) {
          expect(loginRes.body).toHaveProperty('data');
        } else {
          expect(loginRes.body).toHaveProperty('message');
        }

        // GET /api/posts
        const postsRes = await request(app).get('/api/posts');
        expect(typeof postsRes.body.success).toBe('boolean');
        expect(postsRes.headers['content-type']).toMatch(/application\/json/);
        if (postsRes.body.success) {
          expect(postsRes.body).toHaveProperty('data');
        } else {
          expect(postsRes.body).toHaveProperty('message');
        }

        // GET /api/user/profile (authenticated)
        const token = loginRes.body.data?.token;
        if (token) {
          const profileRes = await request(app)
            .get('/api/user/profile')
            .set('Authorization', `Bearer ${token}`);
          expect(typeof profileRes.body.success).toBe('boolean');
          expect(profileRes.headers['content-type']).toMatch(/application\/json/);
          if (profileRes.body.success) {
            expect(profileRes.body).toHaveProperty('data');
          } else {
            expect(profileRes.body).toHaveProperty('message');
          }
        }

        // Error response (invalid login)
        const errRes = await request(app)
          .post('/api/auth/login')
          .send({ email, password: 'wrongpassword' });
        expect(errRes.body.success).toBe(false);
        expect(errRes.body).toHaveProperty('message');
        expect(errRes.headers['content-type']).toMatch(/application\/json/);
      }
    ),
    { numRuns: 3 }
  );
});
