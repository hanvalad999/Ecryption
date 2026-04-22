import { UserPreview } from "../types";

type UserCardProps = {
  user: UserPreview;
  compact?: boolean;
};

export function UserCard({ user, compact = false }: UserCardProps) {
  return (
    <article className={`card user-card${compact ? " compact" : ""}`}>
      <div className="avatar avatar-lg">
        {user.avatar}
        {user.isOnline ? <span className="presence" /> : null}
      </div>
      <div className="user-card-copy">
        <strong>{user.fullName}</strong>
        <span>@{user.username}</span>
        <p>{user.title}</p>
      </div>
      {user.mutualFriends ? <small>{user.mutualFriends} общих контактов</small> : null}
      <button className="secondary-button">Подписаться</button>
    </article>
  );
}
