import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useFavorites } from '../../hooks/useFavorites';
import shortLogo from '../../assets/logo/short-logo.png';

const navItems = [
  { id: 'home', label: 'Главная', path: '/' },
  { id: 'catalog', label: 'Каталог', path: '/catalog' },
  { id: 'palette', label: 'Палитра', path: '/palette' },
  { id: 'about', label: 'О нас', path: '/about' },
  { id: 'contacts', label: 'Контакты', path: '/contacts' },
  { id: 'delivery', label: 'Доставка', path: '/delivery' },
];

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { favoritesCount } = useFavorites();

  const currentSection = (() => {
    const path = location.pathname;
    if (path.startsWith('/catalog')) return 'catalog';
    if (path.startsWith('/cart')) return 'cart';
    if (path.startsWith('/favorites')) return 'favorites';
    if (path.startsWith('/palette')) return 'palette';
    if (path.startsWith('/auth')) return 'auth';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/about')) return 'about';
    if (path.startsWith('/contacts')) return 'contacts';
    if (path.startsWith('/delivery')) return 'delivery';
    return 'home';
  })();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="app-header app-header--candy">
      <div className="app-header__topbar">
        <span className="app-header__topbar-item">Барнаул</span>
        <span className="app-header__topbar-item">Ежедневно 9:00-21:00</span>
        <span className="app-header__topbar-item">Доставка в день заказа</span>
      </div>

      <div className={`app-header__inner app-header__inner--candy ${isAdmin ? 'app-header__inner--admin' : ''}`}>
        <button type="button" className="app-header__brand app-header__brand--candy" onClick={() => navigate('/')}>
          <div className="app-header__logo">
            <img src={shortLogo} alt="Шарландия" className="app-header__logo-image" />
          </div>
          <div className="app-header__brand-text">
            <h1 className="app-header__title">Шарландия</h1>
            <span className="app-header__tagline">оформление праздников и воздушные композиции</span>
          </div>
        </button>

        <nav className={`app-header__nav app-header__nav--candy ${isAdmin ? 'app-header__nav--admin' : ''}`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`app-header__nav-link ${currentSection === item.id ? 'app-header__nav-link--active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className={`app-header__actions app-header__actions--candy ${isAdmin ? 'app-header__actions--admin' : ''}`}>
          <button
            type="button"
            className="app-header__action-btn app-header__action-btn--icon"
            onClick={() => navigate('/favorites')}
            title="Избранное"
            aria-label="Избранное"
          >
            <svg className="app-header__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21.2 10.55 19.88C5.4 15.22 2 12.14 2 8.35 2 5.27 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6.02 6.02 0 0 1 16.5 3C19.58 3 22 5.27 22 8.35c0 3.79-3.4 6.87-8.55 11.53L12 21.2Z"
                fill="currentColor"
              />
            </svg>
            {favoritesCount > 0 && <span className="app-header__badge">{favoritesCount}</span>}
          </button>

          {isAuthenticated ? (
            <>
              <button
                type="button"
                className="app-header__action-btn"
                onClick={() => navigate('/profile')}
                title="Личный кабинет"
              >
                {user?.name || 'Профиль'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="app-header__action-btn"
                  onClick={() => navigate('/admin')}
                  title="Панель управления"
                >
                  Панель
                </button>
              )}
              <button
                type="button"
                className="app-header__action-btn"
                onClick={handleLogout}
                title="Выйти"
              >
                Выйти
              </button>
            </>
          ) : (
            <button
              type="button"
              className="app-header__action-btn app-header__action-btn--login"
              onClick={() => navigate('/auth')}
            >
              Войти
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
