import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { updateProfile } from '../store/slices/authSlice';
import { User } from '../types';

const ProfilePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, error } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [isEditing, setIsEditing] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updatedData: Partial<User> = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim()
    };

    const result = await dispatch(updateProfile(updatedData));

    if (updateProfile.fulfilled.match(result)) {
      setSaveMessage('Профиль успешно обновлен!');
      setIsEditing(false);
      setTimeout(() => setSaveMessage(''), 3000);
    } else {
      setSaveMessage('Ошибка при обновлении профиля');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
    setIsEditing(false);
    setSaveMessage('');
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="error">
          <p>Необходимо войти в систему для просмотра профиля</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h2>Мой профиль</h2>
          {!isEditing && (
            <button
              className="edit-btn"
              onClick={() => setIsEditing(true)}
            >
              Редактировать
            </button>
          )}
        </div>

        {saveMessage && (
          <div className={`save-message ${saveMessage.includes('Ошибка') ? 'error' : 'success'}`}>
            {saveMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label htmlFor="name">Имя:</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              disabled={!isEditing}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={!isEditing}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Телефон:</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={!isEditing}
              placeholder="+7 (999) 123-45-67"
            />
          </div>

          <div className="form-group">
            <label>ID пользователя:</label>
            <input
              type="text"
              value={user.id}
              disabled
              className="disabled"
            />
          </div>

          <div className="form-group">
            <label>Дата регистрации:</label>
            <input
              type="text"
              value={new Date(user.createdAt).toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
              disabled
              className="disabled"
            />
          </div>

          {isEditing && (
            <div className="form-actions">
              <button
                type="submit"
                className="save-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={handleCancel}
                disabled={isLoading}
              >
                Отмена
              </button>
            </div>
          )}
        </form>

        {error && (
          <div className="error-message">
            <p>Ошибка: {error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
