import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const feedbackSchema = yup.object({
  message: yup
    .string()
    .min(10, 'Сообщение должно содержать минимум 10 символов')
    .required('Сообщение обязательно')
});

const FeedbackSection = ({ user }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm({
    resolver: yupResolver(feedbackSchema),
    defaultValues: {
      message: ''
    }
  });

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = () => {
    const savedFeedbacks = localStorage.getItem('lab5_feedbacks');
    if (savedFeedbacks) {
      try {
        setFeedbacks(JSON.parse(savedFeedbacks));
      } catch (error) {
        console.error('Ошибка при загрузке отзывов:', error);
      }
    }
  };

  const saveFeedbacks = (newFeedbacks) => {
    localStorage.setItem('lab5_feedbacks', JSON.stringify(newFeedbacks));
  };

  const onSubmit = React.useCallback(async (data) => {
    try {
      const newFeedback = {
        id: Date.now(),
        message: data.message,
        userName: user.name,
        userEmail: user.email,
        date: new Date().toLocaleString('ru-RU'),
        userId: user.id
      };

      const updatedFeedbacks = [...feedbacks, newFeedback];
      setFeedbacks(updatedFeedbacks);
      saveFeedbacks(updatedFeedbacks);
      reset();

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

    } catch (error) {
      console.error('Ошибка при отправке отзыва:', error);
    }
  }, [feedbacks, user, reset]);

  const deleteFeedback = React.useCallback((feedbackId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      const updatedFeedbacks = feedbacks.filter(f => f.id !== feedbackId);
      setFeedbacks(updatedFeedbacks);
      saveFeedbacks(updatedFeedbacks);
    }
  }, [feedbacks]);

  const canDeleteFeedback = (feedback) => {
    return user.role === 'admin' || feedback.userId === user.id;
  };

  return (
    <div className="feedback-section">
      <h3 style={{ marginBottom: '20px' }}>Обратная связь</h3>

      {showSuccess && (
        <div className="success-banner">
          Отзыв успешно отправлен!
        </div>
      )}

      <div className="feedback-form">
        <h4>Оставить отзыв</h4>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="message">Ваш отзыв:</label>
            <textarea
              id="message"
              rows="4"
              {...register('message')}
              className={errors.message ? 'error' : ''}
              placeholder="Поделитесь своими впечатлениями..."
              style={{
                width: '100%',
                padding: '10px',
                border: errors.message ? '1px solid #dc3545' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '16px',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            />
            {errors.message && (
              <div className="error-message">{errors.message.message}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn"
            disabled={isSubmitting}
            style={{ width: 'auto', padding: '10px 20px' }}
          >
            {isSubmitting ? 'Отправка...' : 'Отправить отзыв'}
          </button>
        </form>
      </div>

      <div className="feedback-list">
        <h4>Отзывы пользователей ({feedbacks.length})</h4>

        {feedbacks.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>
            Пока нет отзывов. Будьте первым!
          </p>
        ) : (
          <div>
            {feedbacks.map((feedback) => (
              <div key={feedback.id} className="feedback-item">
                <div style={{ marginBottom: '10px' }}>
                  <strong>{feedback.userName}</strong>
                  <span style={{ color: '#666', marginLeft: '10px', fontSize: '14px' }}>
                    {feedback.userEmail}
                  </span>
                </div>

                <div style={{ marginBottom: '10px', lineHeight: '1.5' }}>
                  {feedback.message}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                  color: '#666'
                }}>
                  <span className="feedback-date">{feedback.date}</span>

                  {canDeleteFeedback(feedback) && (
                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      style={{
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      Удалить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackSection;
