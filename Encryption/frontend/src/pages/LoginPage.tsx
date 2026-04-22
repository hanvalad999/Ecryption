import { Link } from "react-router-dom";

export function LoginPage() {
  return (
    <div className="auth-card">
      <div className="section-heading">
        <span className="eyebrow">Вход</span>
        <h2>Авторизация в Edu Social</h2>
        <p>Подключите здесь JWT login endpoint после запуска backend.</p>
      </div>

      <form className="form-grid">
        <label>
          Email или username
          <input type="text" placeholder="cryptomila" />
        </label>
        <label>
          Пароль
          <input type="password" placeholder="••••••••" />
        </label>
        <button type="submit" className="primary-button">
          Войти
        </button>
      </form>

      <p className="auth-footer">
        Нет аккаунта? <Link to="/register">Создать профиль</Link>
      </p>
    </div>
  );
}
