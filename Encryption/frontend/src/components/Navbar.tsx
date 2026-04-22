import { NavLink } from "react-router-dom";
import { currentUser } from "../data/mockData";
import { NavItem } from "../types";

const navItems: NavItem[] = [
  { label: "Лента", to: "/feed" },
  { label: "Поиск", to: "/search" },
  { label: "Чат", to: "/chat" },
  { label: "Профиль", to: "/profile" }
];

export function Navbar() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <NavLink to="/feed" className="brand-lock">
          <span className="brand-badge">ES</span>
          <span className="brand-text">
            <strong>Edu Social</strong>
            <small>secure community demo</small>
          </span>
        </NavLink>

        <nav className="nav-links" aria-label="Основная навигация">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-pill${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="user-chip">
          <div className="avatar">{currentUser.avatar}</div>
          <div>
            <strong>{currentUser.fullName}</strong>
            <span>@{currentUser.username}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
