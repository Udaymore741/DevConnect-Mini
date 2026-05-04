const Post = require('../models/Post');

/**
 * GET /api/posts
 * Returns all posts sorted by createdAt descending, with userId populated.
 * Validates: Requirements 6.1, 6.2, 6.3
 */
async function getAllPosts(req, res) {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .populate('userId', 'name email');

  return res.status(200).json({ success: true, data: posts });
}

/**
 * POST /api/posts
 * Creates a new post associated with the authenticated user.
 * Validates: Requirements 5.1, 5.4
 */
async function createPost(req, res) {
  const { title, description } = req.body;

  const post = await Post.create({
    title,
    description,
    userId: req.user.userId,
  });

  return res.status(201).json({ success: true, data: post });
}

/**
 * PUT /api/posts/:id
 * Updates a post — owner only.
 * Validates: Requirements 7.1, 7.2, 7.3
 */
async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  if (post.userId.toString() !== req.user.userId) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  const { title, description } = req.body;

  const updatedPost = await Post.findByIdAndUpdate(
    req.params.id,
    { title, description },
    { new: true }
  );

  return res.status(200).json({ success: true, data: updatedPost });
}

/**
 * DELETE /api/posts/:id
 * Deletes a post — owner only.
 * Validates: Requirements 8.1, 8.2, 8.3
 */
async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  if (post.userId.toString() !== req.user.userId) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  await post.deleteOne();

  return res.status(200).json({ success: true, data: { message: 'Post deleted' } });
}

/**
 * POST /api/posts/:id/like
 * Toggles the authenticated user's like on a post.
 * Validates: Requirements 9.1, 9.2, 9.4
 */
async function toggleLike(req, res) {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  const userId = req.user.userId;
  const alreadyLiked = post.likes.some((id) => id.toString() === userId);

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== userId);
  } else {
    post.likes.push(userId);
  }

  await post.save();

  return res.status(200).json({ success: true, data: post });
}

module.exports = { getAllPosts, createPost, updatePost, deletePost, toggleLike };
