process.env.JWT_SECRET = 'test-secret';

require('./setup');

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../index');

/**
 * Helper: register a user and return a valid JWT token
 */
async function getValidToken() {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Middleware Tester',
    email: `mw_${Date.now()}@example.com`,
    password: 'password123',
  });
  return res.body.data.token;
}

describe('Auth Middleware', () => {
  describe('GET /api/user/profile (protected endpoint)', () => {
    it('passes through and returns 200 with a valid Bearer token', async () => {
      const token = await getValidToken();

      const res = await request(app)
        .get('/api/user/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('returns 401 when no Authorization header is provided', async () => {
      const res = await request(app).get('/api/user/profile');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 401 for an expired token', async () => {
      const expiredToken = jwt.sign(
        { userId: 'someUserId' },
        process.env.JWT_SECRET,
        { expiresIn: '-1s' }
      );

      const res = await request(app)
        .get('/api/user/profile')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 401 for a malformed (random string) token', async () => {
      const res = await request(app)
        .get('/api/user/profile')
        .set('Authorization', 'Bearer this.is.not.a.valid.jwt');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
