import { PostCard } from "../components/PostCard";
import { UserCard } from "../components/UserCard";
import { posts, suggestedUsers } from "../data/mockData";

export function FeedPage() {
  return (
    <div className="dashboard-grid">
      <section className="content-column">
        <div className="section-heading inline">
          <div>
            <span className="eyebrow">Лента</span>
            <h1>Новости сообщества</h1>
          </div>
          <button className="primary-button">Новый пост</button>
        </div>

        <article className="card composer-card">
          <textarea
            placeholder="Поделитесь обновлением по проекту, архитектуре или безопасности..."
            rows={4}
          />
          <div className="composer-actions">
            <div className="tag-row">
              <span className="tag">#spring</span>
              <span className="tag">#security</span>
              <span className="tag">#messages</span>
            </div>
            <button className="secondary-button">Опубликовать</button>
          </div>
        </article>

        <div className="stack">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </section>

      <aside className="sidebar-column">
        <section className="card side-panel">
          <div className="section-heading compact">
            <span className="eyebrow">Рекомендации</span>
            <h2>Кого добавить</h2>
          </div>
          <div className="stack">
            {suggestedUsers.map((user) => (
              <UserCard key={user.id} user={user} compact />
            ))}
          </div>
        </section>

        <section className="card side-panel accent-card">
          <span className="eyebrow">Безопасность</span>
          <h2>Protected chat enabled</h2>
          <p>
            Для учебной версии здесь можно показывать статус шифрования сообщений,
            срок жизни access token и активные сессии пользователя.
          </p>
        </section>
      </aside>
    </div>
  );
}
