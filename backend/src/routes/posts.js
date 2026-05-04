const { Router } = require('express');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createPostValidator, updatePostValidator } = require('../validators/postValidators');
const { getAllPosts, createPost, updatePost, deletePost, toggleLike } = require('../controllers/postController');

const router = Router();

// GET /api/posts — public; returns all posts sorted by createdAt desc
router.get('/', getAllPosts);

// POST /api/posts — protected; creates a new post
router.post('/', authMiddleware, createPostValidator, validate, createPost);

// PUT /api/posts/:id — protected; updates a post (owner only)
router.put('/:id', authMiddleware, updatePostValidator, validate, updatePost);

// DELETE /api/posts/:id — protected; deletes a post (owner only)
router.delete('/:id', authMiddleware, deletePost);

// POST /api/posts/:id/like — protected; toggles like on a post
router.post('/:id/like', authMiddleware, toggleLike);

module.exports = router;
