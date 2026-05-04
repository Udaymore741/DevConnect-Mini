import { Link } from 'react-router-dom';

/**
 * PostCard component
 *
 * Props:
 *   post           - { _id, title, description, userId: { _id, name, email }, likes: [], createdAt }
 *   onLike         - (postId: string) => void
 *   onDelete       - (postId: string) => void
 *   currentUserId  - string | null
 */
export default function PostCard({ post, onLike, onDelete, currentUserId }) {
  const isOwner = post.userId?._id === currentUserId;
  const hasLiked = currentUserId && post.likes.includes(currentUserId);
  const likeCount = post.likes.length;

  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow duration-200 flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-gray-800 break-words">{post.title}</h2>

      <p className="text-gray-600 flex-1 break-words">{post.description}</p>

      <div className="text-sm text-gray-500">
        <span className="font-medium text-gray-700">{post.userId?.name}</span>
        {' - '}
        <span>{post.userId?.email}</span>
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <button
          onClick={() => onLike(post._id)}
          className={
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 ' +
            (hasLiked
              ? 'bg-red-50 text-red-500 hover:bg-red-100'
              : 'bg-gray-50 text-gray-500 hover:bg-gray-100')
          }
          aria-label={hasLiked ? 'Unlike post' : 'Like post'}
        >
          <span aria-hidden="true">{hasLiked ? '\u2764\uFE0F' : '\uD83E\uDD0D'}</span>
          <span>{likeCount}</span>
        </button>

        {isOwner && (
          <>
            <Link
              to={'/posts/' + post._id + '/edit'}
              className="ml-auto px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors duration-150"
            >
              Edit
            </Link>
            <button
              onClick={() => onDelete(post._id)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-150"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
