import React from 'react';
import { useTheme } from '../context/ThemeContext';

const HomePage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={`home-page ${theme}`}>
      <div className="hero-section">
        <h1>Лабораторная работа 4</h1>
        <p className="subtitle">React: Контекст, Хуки, Маршрутизация и Управление состоянием</p>

        <div className="theme-toggle">
          <button onClick={toggleTheme} className="theme-btn">
            {theme === 'light' ? 'Переключить на темную тему' : 'Переключить на светлую тему'}
          </button>
          <p className="current-theme">
            Текущая тема: <strong>{theme === 'light' ? 'Светлая' : 'Темная'}</strong>
          </p>
        </div>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <h3>React Context API</h3>
          <p>Управление состоянием темы через контекст с автоматическим сохранением в localStorage</p>
        </div>

        <div className="feature-card">
          <h3>React Hooks</h3>
          <p>Демонстрация useState и useEffect с жизненным циклом компонента (mount, update, unmount)</p>
        </div>

        <div className="feature-card">
          <h3>Маршрутизация</h3>
          <p>Простая реализация роутинга без внешних библиотек с поддержкой истории браузера</p>
        </div>

        <div className="feature-card">
          <h3>Redux-like Store</h3>
          <p>Собственная реализация управления состоянием с actions, reducers и subscribers</p>
        </div>
      </div>

      <div className="tech-stack">
        <h3>🛠 Используемые технологии</h3>
        <div className="tech-tags">
          <span className="tech-tag">React 18</span>
          <span className="tech-tag">TypeScript</span>
          <span className="tech-tag">Context API</span>
          <span className="tech-tag">Custom Hooks</span>
          <span className="tech-tag">Local Storage</span>
          <span className="tech-tag">CSS3</span>
        </div>
      </div>

      <div className="objectives">
        <h3> Цели лабораторной работы</h3>
        <ul>
          <li>Изучить React Context API для управления глобальным состоянием</li>
          <li>Освоить React Hooks: useState и useEffect</li>
          <li>Понять жизненный цикл компонента в React</li>
          <li>Реализовать простую маршрутизацию</li>
          <li>Изучить принципы управления состоянием (Redux pattern)</li>
        </ul>
      </div>
    </div>
  );
};

export default HomePage;
