import { Post } from "../types";

type PostCardProps = {
  post: Post;
};

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="card post-card">
      <div className="post-head">
        <div className="avatar avatar-lg">{post.author.avatar}</div>
        <div>
          <strong>{post.author.fullName}</strong>
          <p>
            @{post.author.username} • {post.createdAt}
          </p>
        </div>
      </div>

      <p className="post-content">{post.content}</p>

      <div className="tag-row">
        {post.tags.map((tag) => (
          <span key={tag} className="tag">
            #{tag}
          </span>
        ))}
      </div>

      <div className="meta-row">
        <span>{post.likes} лайков</span>
        <span>{post.comments} комментариев</span>
      </div>
    </article>
  );
}
