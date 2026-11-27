import React from 'react';
import { useRouter, Route } from './SimpleRouter';
import { useTheme } from '../context/ThemeContext';

const Navigation: React.FC = () => {
  const { currentRoute, navigate } = useRouter();
  const { theme } = useTheme();

  const navItems = [
    { route: 'home' as Route, label: ' Главная'},
    { route: 'hooks' as Route, label: ' Хуки'},
    { route: 'counter' as Route, label: ' Счетчик'},
    { route: 'about' as Route, label: ' О проекте'}
  ];

  return (
    <nav className={`navigation ${theme}`}>
      <div className="nav-container">
        <div className="nav-brand">
          <h1 className="brand-title">React Lab 4</h1>
          <p className="brand-subtitle">Демонстрация концепций</p>
        </div>

        <div className="nav-menu">
          {navItems.map((item) => (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              className={`nav-item ${currentRoute === item.route ? 'active' : ''}`}
            >
              <span className="nav-label">{item.label}</span>
              {currentRoute === item.route && <span className="nav-indicator"></span>}
            </button>
          ))}
        </div>

        <div className="nav-footer">
          <div className="theme-info">
            <span className="theme-label">Тема:</span>
            <span className="theme-value">{theme === 'light' ? 'Светлая' : 'Темная'}</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
