import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    onPageChange('login');
  };

  const navItems = [
    { id: 'feedback-list', label: 'Отзывы', requireAuth: true },
    { id: 'feedback-form', label: 'Оставить отзыв', requireAuth: true },
    { id: 'profile', label: 'Профиль', requireAuth: true },
    { id: 'login', label: 'Вход', requireAuth: false },
    { id: 'register', label: 'Регистрация', requireAuth: false }
  ];

  const getVisibleNavItems = () => {
    if (user) {

      return navItems.filter(item => item.requireAuth || item.id === 'login' || item.id === 'register');
    } else {

      return navItems.filter(item => !item.requireAuth);
    }
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <h1>Lab 6 - Отзывы</h1>
        </div>

        <div className="nav-menu">
          <ul className="nav-list">
            {getVisibleNavItems().map((item) => (
              <li key={item.id}>
                <button
                  className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => onPageChange(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-user">
          {user ? (
            <div className="user-info">
              <span className="user-name">Привет, {user.name}!</span>
              <button className="logout-btn" onClick={handleLogout}>
                Выйти
              </button>
            </div>
          ) : (
            <div className="guest-info">
              <span>Гость</span>
            </div>
          )}
        </div>
      </div>

      <div className="nav-mobile">
        <div className="mobile-nav-header">
          <h3>Меню</h3>
          {user && <span className="mobile-user-name">Привет, {user.name}!</span>}
        </div>
        <ul className="mobile-nav-list">
          {getVisibleNavItems().map((item) => (
            <li key={item.id}>
              <button
                className={`mobile-nav-link ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => onPageChange(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
          {user && (
            <li>
              <button className="mobile-logout-btn" onClick={handleLogout}>
                Выйти
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
