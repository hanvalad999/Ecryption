import { PostCard } from "../components/PostCard";
import { ProfileHeader } from "../components/ProfileHeader";
import { posts, suggestedUsers } from "../data/mockData";

export function ProfilePage() {
  return (
    <div className="stack page-stack">
      <ProfileHeader />

      <div className="dashboard-grid profile-grid">
        <section className="content-column">
          <div className="section-heading inline">
            <div>
              <span className="eyebrow">О пользователе</span>
              <h2>Публикации и активность</h2>
            </div>
          </div>
          <div className="stack">
            {posts.slice(0, 2).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>

        <aside className="sidebar-column">
          <section className="card side-panel">
            <span className="eyebrow">Навыки</span>
            <h2>Фокус профиля</h2>
            <div className="tag-row">
              <span className="tag">Java</span>
              <span className="tag">Spring Boot</span>
              <span className="tag">JWT</span>
              <span className="tag">AES-GCM</span>
            </div>
          </section>
          <section className="card side-panel">
            <span className="eyebrow">Контакты</span>
            <h2>Близкий круг</h2>
            <div className="stack">
              {suggestedUsers.map((user) => (
                <div className="mini-user" key={user.id}>
                  <div className="avatar">{user.avatar}</div>
                  <div>
                    <strong>{user.fullName}</strong>
                    <span>@{user.username}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
