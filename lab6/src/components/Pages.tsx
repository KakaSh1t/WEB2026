import { useEffect } from 'react';
import { User } from '../api';
import { deleteFeedback, fetchFeedback, useAppDispatch, useAppSelector } from '../store';

export type Page = 'home' | 'login' | 'register' | 'feedback-form' | 'feedback-list' | 'profile';

export const HomePage = ({ onPageChange }: { onPageChange: (page: Page) => void }) => {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <>
      <h1>Добро пожаловать в систему отзывов</h1>
      <div className="card">
        <h3>{user ? `Рады вас видеть, ${user.name}!` : 'Начните работу с системой'}</h3>
        <p className="muted">
          Лабораторная работа 6: Клиент-серверное приложение с REST API и Redux
        </p>
        {user ? (
          <>
            <p>Используйте навигационное меню для работы с системой отзывов.</p>
            <div className="buttons">
              <button className="btn btn--primary" onClick={() => onPageChange('feedback-form')}>
                Оставить отзыв
              </button>
              <button className="btn btn--secondary" onClick={() => onPageChange('feedback-list')}>
                Посмотреть отзывы
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              Для доступа к функциям системы необходимо войти в аккаунт или зарегистрироваться.
            </p>
            <div className="buttons">
              <button className="btn btn--primary" onClick={() => onPageChange('login')}>
                Войти в систему
              </button>
              <button className="btn btn--secondary" onClick={() => onPageChange('register')}>
                Зарегистрироваться
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

const formatDate = (date: string) =>
  new Date(date).toLocaleString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const FeedbackList = ({ user }: { user: User }) => {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector((state) => state.feedback);

  useEffect(() => {
    dispatch(fetchFeedback());
  }, [dispatch]);

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      dispatch(deleteFeedback(id));
    }
  };

  return (
    <div className="card">
      <h3>Отзывы пользователей</h3>

      {error && (
        <>
          <div className="alert alert--error">{error}</div>
          <button className="btn btn--primary" onClick={() => dispatch(fetchFeedback())}>
            Попробовать снова
          </button>
        </>
      )}

      {isLoading && items.length === 0 && <p className="muted">Загрузка отзывов...</p>}

      {!isLoading && !error && items.length === 0 && (
        <p className="muted">Пока нет отзывов. Будьте первым, кто оставит отзыв!</p>
      )}

      {items.map((item) => (
        <div className="feedback" key={item.id}>
          <div className="feedback__header">
            <div>
              <strong>{item.user.name}</strong>
              <span className="feedback__date">{formatDate(item.createdAt)}</span>
            </div>
            {(item.user.id === user.id || user.role === 'admin') && (
              <button
                className="btn btn--danger btn--small"
                onClick={() => handleDelete(item.id)}
              >
                Удалить
              </button>
            )}
          </div>
          <p>{item.message}</p>
        </div>
      ))}
    </div>
  );
};
