import { Link, Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <span className="eyebrow">Edu Social</span>
        <h1>Учебная соцсеть для практики Java, API и криптографии.</h1>
        <p>
          Лента, профиль, чат и поиск пользователей в одном аккуратном интерфейсе.
          В реальном проекте сюда подключается Spring Boot backend с JWT и защищёнными сообщениями.
        </p>
        <div className="hero-grid">
          <div className="hero-tile">
            <strong>JWT Auth</strong>
            <span>короткоживущие access tokens</span>
          </div>
          <div className="hero-tile">
            <strong>Private Chat</strong>
            <span>AES-GCM + подпись сообщений</span>
          </div>
          <div className="hero-tile">
            <strong>Feed UI</strong>
            <span>адаптивная лента и карточки</span>
          </div>
          <div className="hero-tile">
            <strong>Search</strong>
            <span>поиск пользователей и подписок</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="brand-lockup">
          <Link to="/feed" className="brand-mark">
            ES
          </Link>
          <div>
            <strong>Edu Social</strong>
            <p>Учебный интерфейс социальной сети</p>
          </div>
        </div>
        <Outlet />
      </section>
    </div>
  );
}
