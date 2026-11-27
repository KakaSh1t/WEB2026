import { useEffect, useState } from 'react';
import './styles.css';
import { checkAuthStatus, logoutUser, useAppDispatch, useAppSelector } from './store';
import { FeedbackForm, LoginForm, ProfileForm, RegisterForm } from './components/Forms';
import { FeedbackList, HomePage, Page } from './components/Pages';

const guestItems: [Page, string][] = [
  ['home', 'Главная'],
  ['login', 'Вход'],
  ['register', 'Регистрация'],
];

const userItems: [Page, string][] = [
  ['home', 'Главная'],
  ['feedback-list', 'Отзывы'],
  ['feedback-form', 'Оставить отзыв'],
  ['profile', 'Профиль'],
];

interface NavigationProps {
  page: Page;
  onPageChange: (page: Page) => void;
}

const Navigation = ({ page, onPageChange }: NavigationProps) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    onPageChange('login');
  };

  return (
    <nav className="navigation">
      <div className="container navigation__inner">
        <span className="logo">Lab 6 - Отзывы</span>
        <ul>
          {(user ? userItems : guestItems).map(([id, label]) => (
            <li key={id}>
              <button
                className={id === page ? 'navigation__link navigation__link--active' : 'navigation__link'}
                onClick={() => onPageChange(id)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
        <div className="navigation__user">
          {user ? (
            <>
              <span>Привет, {user.name}!</span>
              <button className="btn btn--secondary btn--small" onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) : (
            <span>Гость</span>
          )}
        </div>
      </div>
    </nav>
  );
};

const App = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [page, setPage] = useState<Page>('home');

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  const renderPage = () => {
    if (!user) {
      if (page === 'home') return <HomePage onPageChange={setPage} />;
      return page === 'register' ? <RegisterForm /> : <LoginForm />;
    }

    switch (page) {
      case 'feedback-form':
        return <FeedbackForm />;
      case 'feedback-list':
        return <FeedbackList user={user} />;
      case 'profile':
        return <ProfileForm user={user} />;
      default:
        return <HomePage onPageChange={setPage} />;
    }
  };

  return (
    <div className="app">
      <Navigation page={page} onPageChange={setPage} />
      <main className="main">
        <div className="container">{renderPage()}</div>
      </main>
      <footer className="footer">
        <p>&copy; 2025 Лабораторная работа 6 - Клиент-серверное приложение</p>
        <p>React + TypeScript + Redux + Express.js</p>
      </footer>
    </div>
  );
};

export default App;
