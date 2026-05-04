process.env.JWT_SECRET = 'test-secret';

require('./setup');

const request = require('supertest');
const app = require('../index');

describe('Auth Controller', () => {
  const validUser = {
    name: 'Alice Dev',
    email: 'alice@example.com',
    password: 'password123',
  };

  describe('POST /api/auth/register', () => {
    it('returns 201 with { success: true, data: { name, email, token } } for valid data', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(validUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        name: validUser.name,
        email: validUser.email,
      });
      expect(typeof res.body.data.token).toBe('string');
      expect(res.body.data.token.length).toBeGreaterThan(0);
    });

    it('returns 409 with { success: false, message: "Email already in use" } for duplicate email', async () => {
      // Register once
      await request(app).post('/api/auth/register').send(validUser);

      // Register again with same email
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, name: 'Bob Dev' });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Email already in use');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Register a user before each login test
      await request(app).post('/api/auth/register').send(validUser);
    });

    it('returns 200 with { success: true, data: { name, email, token } } for correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: validUser.email, password: validUser.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        name: validUser.name,
        email: validUser.email,
      });
      expect(typeof res.body.data.token).toBe('string');
      expect(res.body.data.token.length).toBeGreaterThan(0);
    });

    it('returns 401 with { success: false, message: "Invalid credentials" } for wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: validUser.email, password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid credentials');
    });

    it('returns 401 for non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: validUser.password });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
