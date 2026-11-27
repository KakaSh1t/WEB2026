import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { load, useAuth } from './AuthContext';

const FEEDBACKS_KEY = 'lab5_feedbacks';

const schema = yup.object({
  message: yup
    .string()
    .min(10, 'Сообщение должно содержать минимум 10 символов')
    .required('Сообщение обязательно'),
});

const Feedback = () => {
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState(() => load(FEEDBACKS_KEY, []));
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  useEffect(() => {
    localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
  }, [feedbacks]);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setSent(false), 3000);
    return () => clearTimeout(timer);
  }, [sent]);

  const onSubmit = useCallback(
    (data) => {
      const feedback = {
        id: Date.now(),
        message: data.message,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        date: new Date().toLocaleString('ru-RU'),
      };
      setFeedbacks((list) => [...list, feedback]);
      reset();
      setSent(true);
    },
    [user, reset]
  );

  const remove = useCallback((id) => {
    if (window.confirm('Удалить этот отзыв?')) {
      setFeedbacks((list) => list.filter((f) => f.id !== id));
    }
  }, []);

  return (
    <>
      <div className="card">
        <h3>Оставить отзыв</h3>
        {sent && <div className="banner success">Отзыв успешно отправлен!</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label htmlFor="message">Ваш отзыв:</label>
            <textarea
              id="message"
              rows="4"
              placeholder="Поделитесь своими впечатлениями..."
              className={errors.message ? 'invalid' : ''}
              {...register('message')}
            />
            {errors.message && <div className="error-message">{errors.message.message}</div>}
          </div>

          <button type="submit" className="btn" disabled={isSubmitting}>
            Отправить отзыв
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Отзывы ({feedbacks.length})</h3>

        {feedbacks.length === 0 && <p className="muted">Пока нет отзывов. Будьте первым!</p>}

        {feedbacks.map((f) => (
          <div className="feedback" key={f.id}>
            <div>
              <strong>{f.userName}</strong> <span className="muted">{f.userEmail}</span>
            </div>
            <p>{f.message}</p>
            <div className="feedback-footer">
              <span className="muted">{f.date}</span>
              {(user.role === 'admin' || f.userId === user.id) && (
                <button className="btn btn--danger btn--small" onClick={() => remove(f.id)}>
                  Удалить
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Feedback;
