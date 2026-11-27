import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

interface HomePageProps {
  onPageChange: (page: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onPageChange }) => {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="hero-section">
          <h1>Добро пожаловать в систему отзывов</h1>
          <p className="hero-description">
            Лабораторная работа 6: Клиент-серверное приложение с REST API и Redux
          </p>
        </div>

        {user ? (
          <div className="user-welcome">
            <h2>Рады вас видеть, {user.name}!</h2>
            <p>Используйте навигационное меню для работы с системой отзывов.</p>
            <div className="quick-actions">
              <button
                className="quick-action-btn"
                onClick={() => onPageChange('feedback-form')}
              >
                Оставить отзыв
              </button>
              <button
                className="quick-action-btn secondary"
                onClick={() => onPageChange('feedback-list')}
              >
                Посмотреть отзывы
              </button>
            </div>
          </div>
        ) : (
          <div className="guest-section">
            <h2>Начните работу с системой</h2>
            <p>Для доступа к функциям системы необходимо войти в аккаунт или зарегистрироваться.</p>
            <div className="auth-actions">
              <button
                className="auth-btn primary"
                onClick={() => onPageChange('login')}
              >
                Войти в систему
              </button>
              <button
                className="auth-btn secondary"
                onClick={() => onPageChange('register')}
              >
                Зарегистрироваться
              </button>
            </div>
          </div>
        )}

        <div className="tech-stack">
          <h3>Используемые технологии</h3>
          <div className="tech-list">
            <span className="tech-item">React 18</span>
            <span className="tech-item">TypeScript</span>
            <span className="tech-item">Redux Toolkit</span>
            <span className="tech-item">Express.js</span>
            <span className="tech-item">REST API</span>
            <span className="tech-item">CSS3</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
