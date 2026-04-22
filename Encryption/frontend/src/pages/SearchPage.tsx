import { UserCard } from "../components/UserCard";
import { suggestedUsers } from "../data/mockData";

export function SearchPage() {
  return (
    <div className="stack page-stack">
      <section className="card search-hero">
        <span className="eyebrow">Поиск</span>
        <h1>Найдите пользователей, друзей и подписки</h1>
        <p>
          Этот экран рассчитан на интеграцию с backend endpoint `GET /users/search?q=...`.
        </p>
        <div className="search-bar">
          <input type="search" placeholder="Поиск по имени, username или навыкам" />
          <button className="primary-button">Найти</button>
        </div>
      </section>

      <section className="search-grid">
        {suggestedUsers.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </section>
    </div>
  );
}
