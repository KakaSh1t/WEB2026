import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchFeedback, deleteFeedback } from '../store/slices/feedbackSlice';
import { User } from '../types';

interface FeedbackItemProps {
  feedback: {
    id: number;
    message: string;
    createdAt: string;
    user: User;
  };
  currentUser: User | null;
  onDelete: (id: number) => void;
}

const FeedbackItem: React.FC<FeedbackItemProps> = ({ feedback, currentUser, onDelete }) => {

  if (!feedback || !feedback.id || !feedback.user) {
    return (
      <div className="feedback-item">
        <div className="error">Ошибка загрузки отзыва</div>
      </div>
    );
  }

  const isOwner = currentUser?.id === feedback.user.id;

  return (
    <div className="feedback-item">
      <div className="feedback-header">
        <div className="feedback-user">
          <strong>{feedback.user.name || 'Неизвестный пользователь'}</strong>
          <span className="feedback-date">
            {new Date(feedback.createdAt).toLocaleDateString('ru-RU', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
        {isOwner && (
          <button
            className="delete-btn"
            onClick={() => onDelete(feedback.id)}
            title="Удалить отзыв"
          >
            ×
          </button>
        )}
      </div>
      <div className="feedback-message">
        {feedback.message}
      </div>
    </div>
  );
};

const FeedbackList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { feedback, loading, error, isLoading } = useSelector((state: RootState) => state.feedback);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchFeedback());
  }, [dispatch]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      await dispatch(deleteFeedback(id));
    }
  };

  if (loading || isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Загрузка отзывов...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <p>Ошибка загрузки отзывов: {error}</p>
        <button onClick={() => dispatch(fetchFeedback())}>
          Попробовать снова
        </button>
      </div>
    );
  }

  if (!feedback || !Array.isArray(feedback)) {
    return (
      <div className="feedback-list">
        <h2>Отзывы пользователей</h2>
        <div className="no-feedback">
          <p>Нет данных для отображения отзывов</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      <h2>Отзывы пользователей</h2>

      {feedback.length === 0 ? (
        <div className="no-feedback">
          <p>Пока нет отзывов. Будьте первым, кто оставит отзыв!</p>
        </div>
      ) : (
        <div className="feedback-container">
          {feedback.map((item) => (
            <FeedbackItem
              key={item?.id || Math.random()}
              feedback={item}
              currentUser={user}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackList;
