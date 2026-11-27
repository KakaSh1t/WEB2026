import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createFeedback, clearError } from '../../store/slices/feedbackSlice';
import { AppDispatch, RootState } from '../../store';
import { FeedbackForm } from '../../types';

const FeedbackFormComponent: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, isLoading } = useSelector((state: RootState) => state.feedback);
  const { user } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState<FeedbackForm>({
    message: ''
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.message.trim()) {
      errors.message = 'Сообщение обязательно';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Сообщение должно содержать минимум 10 символов';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setFormErrors({});
    dispatch(clearError());

    try {
      await dispatch(createFeedback(formData)).unwrap();

      setFormData({ message: '' });

      alert('Отзыв успешно отправлен!');
    } catch (error) {

    }
  };

  if (!user) {
    return (
      <div className="form-container">
        <div className="error">
          <p>Необходимо войти в систему для оставления отзыва</p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>Оставить отзыв</h2>
        <p>Поделитесь своим мнением о нашем сервисе</p>
      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="message">Ваш отзыв</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            className={formErrors.message ? 'error' : ''}
            placeholder="Расскажите о своем опыте использования нашего сервиса..."
            rows={6}
            disabled={loading || isLoading}
          />
          {formErrors.message && (
            <span className="field-error">{formErrors.message}</span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || isLoading}
          >
            {(loading || isLoading) ? 'Отправка...' : 'Отправить отзыв'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackFormComponent;
