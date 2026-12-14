import { formatShortDate, getUserInitial } from "../utils/userUtils";

function PostCard({
  post,
  currentUser,
  onOpenPost,
  onDeletePost,
  onAuthorClick,
}) {
  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwner = post.author?._id === currentUserId;
  const authorName = post.author?.username || "anonymous";

  const handleDelete = (e) => {
    e.stopPropagation();
    onDeletePost(post);
  };

  const handleAuthorClick = (e) => {
    e.stopPropagation();
    if (post.author?._id && onAuthorClick) {
      onAuthorClick(post.author);
    }
  };

  return (
    <article className="post-card" onClick={() => onOpenPost(post)}>
      <span className="post-topic">{post.topic}</span>
      <h3>{post.title}</h3>

      <div className="post-meta post-meta-row">
        <span>Posted by</span>
        <button
          type="button"
          className="author-link-btn"
          onClick={handleAuthorClick}
          title={`View @${authorName}'s profile`}
        >
          {post.author?.profilePicture ? (
            <img
              src={post.author.profilePicture}
              alt={`@${authorName}`}
              className="mini-avatar-img"
            />
          ) : (
            <span className="mini-avatar-fallback">
              {getUserInitial(authorName)}
            </span>
          )}
          <span>@{authorName}</span>
        </button>
        {post.createdAt && <span>• {formatShortDate(post.createdAt)}</span>}
        <span>• {post.replies?.length || 0} replies</span>
      </div>

      <p>{post.content}</p>

      {post.image && (
        <div className="image-preview" style={{ marginTop: "16px" }}>
          <img src={post.image} alt={post.title} />
        </div>
      )}

      <div className="post-actions">
        <button
          className="post-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPost(post);
          }}
        >
          Reply
        </button>

        <button
          className="post-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPost(post);
          }}
        >
          👍 {post.likes?.length || 0}
        </button>

        <button
          className="post-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPost(post);
          }}
        >
          👎 {post.dislikes?.length || 0}
        </button>

        {isOwner && (
          <button
            className="post-action-btn post-delete-btn"
            onClick={handleDelete}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

export default PostCard;