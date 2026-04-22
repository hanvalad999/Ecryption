import { Link } from "react-router-dom";

export function RegisterPage() {
  return (
    <div className="auth-card">
      <div className="section-heading">
        <span className="eyebrow">Регистрация</span>
        <h2>Новый аккаунт</h2>
        <p>Форма рассчитана на дальнейшую интеграцию с `POST /auth/register`.</p>
      </div>

      <form className="form-grid">
        <label>
          Username
          <input type="text" placeholder="cryptomila" />
        </label>
        <label>
          Email
          <input type="email" placeholder="mila@example.com" />
        </label>
        <label>
          Пароль
          <input type="password" placeholder="Минимум 8 символов" />
        </label>
        <label>
          Повторите пароль
          <input type="password" placeholder="••••••••" />
        </label>
        <button type="submit" className="primary-button">
          Зарегистрироваться
        </button>
      </form>

      <p className="auth-footer">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
}
