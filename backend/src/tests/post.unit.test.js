process.env.JWT_SECRET = 'test-secret';

require('./setup');

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../index');

/**
 * Helper: register a user and return { token, userId }
 */
async function createUserAndLogin(overrides = {}) {
  const userData = {
    name: 'Test User',
    email: `user_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    password: 'password123',
    ...overrides,
  };

  const res = await request(app).post('/api/auth/register').send(userData);
  return {
    token: res.body.data.token,
    userId: res.body.data._id,
    email: userData.email,
  };
}

describe('Post Controller', () => {
  let ownerToken;
  let otherToken;

  beforeEach(async () => {
    const owner = await createUserAndLogin();
    const other = await createUserAndLogin();
    ownerToken = owner.token;
    otherToken = other.token;
  });

  describe('POST /api/posts', () => {
    it('returns 201 and creates a post when authenticated', async () => {
      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'My Project', description: 'A cool project' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        title: 'My Project',
        description: 'A cool project',
      });
    });
  });

  describe('GET /api/posts', () => {
    it('returns 200 with an array of posts', async () => {
      // Create a post first
      await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Post 1', description: 'Desc 1' });

      const res = await request(app).get('/api/posts');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('PUT /api/posts/:id', () => {
    let postId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Original Title', description: 'Original Desc' });
      postId = createRes.body.data._id;
    });

    it('returns 200 and updates the post when the owner requests it', async () => {
      const res = await request(app)
        .put(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Updated Title', description: 'Updated Desc' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Title');
    });

    it('returns 403 when a non-owner tries to update', async () => {
      const res = await request(app)
        .put(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ title: 'Hacked Title', description: 'Hacked Desc' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('returns 404 for a non-existent post ID', async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .put(`/api/posts/${nonExistentId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Title', description: 'Desc' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    let postId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'To Delete', description: 'Will be deleted' });
      postId = createRes.body.data._id;
    });

    it('returns 200 when the owner deletes the post', async () => {
      const res = await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('returns 403 when a non-owner tries to delete', async () => {
      const res = await request(app)
        .delete(`/api/posts/${postId}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('returns 404 for a non-existent post ID', async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .delete(`/api/posts/${nonExistentId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/posts/:id/like (toggle)', () => {
    let postId;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Likeable Post', description: 'Like me' });
      postId = createRes.body.data._id;
    });

    it('returns 200 and adds userId to likes on first like', async () => {
      const res = await request(app)
        .post(`/api/posts/${postId}/like`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.likes.length).toBe(1);
    });

    it('returns 200 and removes userId from likes on second like (toggle)', async () => {
      // Like once
      await request(app)
        .post(`/api/posts/${postId}/like`)
        .set('Authorization', `Bearer ${otherToken}`);

      // Like again — should unlike
      const res = await request(app)
        .post(`/api/posts/${postId}/like`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.likes.length).toBe(0);
    });
  });
});
