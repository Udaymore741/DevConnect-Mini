import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import PostCard from '../components/PostCard';

/**
 * Decode the userId from a JWT without a library.
 * Returns null if the token is missing or malformed.
 */
function getUserIdFromToken(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.userId || null;
  } catch {
    return null;
  }
}

export default function Dashboard() {
  const { token } = useAuth();
  const currentUserId = getUserIdFromToken(token);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await client.get('/api/posts');
        setPosts(res.data.data);
      } catch {
        // toast.error is handled by the API client interceptor
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  async function handleLike(postId) {
    try {
      const res = await client.post('/api/posts/' + postId + '/like');
      const updatedPost = res.data.data;
      setPosts((prev) =>
        prev.map((p) => (p._id === updatedPost._id ? updatedPost : p))
      );
    } catch {
      // toast.error is handled by the API client interceptor
    }
  }

  async function handleDelete(postId) {
    try {
      await client.delete('/api/posts/' + postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      toast.success('Post deleted');
    } catch {
      // toast.error is handled by the API client interceptor
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <Link
            to="/posts/create"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-150"
          >
            + Create Post
          </Link>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center py-16">
            <span className="text-gray-500 text-lg">Loading posts...</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && posts.length === 0 && (
          <div className="flex flex-col items-center py-16 text-gray-500">
            <p className="text-lg">No posts yet.</p>
            <p className="text-sm mt-1">Be the first to share your project!</p>
          </div>
        )}

        {/* Posts grid */}
        {!loading && posts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLike={handleLike}
                onDelete={handleDelete}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
