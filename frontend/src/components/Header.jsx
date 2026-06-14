import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="header">
      <div className="header__inner container">
        <NavLink to="/" className="header__brand">
          <span className="header__logo">🩺</span>
          Doctor-Truma
        </NavLink>

        <nav className="header__nav">
          <NavLink to="/doctors">Лікарі</NavLink>
          {user && <NavLink to="/my-appointments">Мої записи</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Адмінка</NavLink>}
        </nav>

        <div className="header__auth">
          {user ? (
            <>
              <span className="header__user">{user.fullName}</span>
              <button className="btn btn--ghost" onClick={handleLogout}>
                Вийти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn--ghost">Увійти</NavLink>
              <NavLink to="/register" className="btn btn--primary">Реєстрація</NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
