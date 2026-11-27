import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const loginSchema = yup.object({
  email: yup
    .string()
    .email('Введите корректный email')
    .required('Email обязателен'),
  password: yup
    .string()
    .min(6, 'Пароль должен содержать минимум 6 символов')
    .required('Пароль обязателен')
});

const LoginForm = ({ onLogin, onSwitchToRegister }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = React.useCallback(async (data) => {
    try {
      const result = onLogin(data.email, data.password);
      if (!result.success) {
        alert(result.error);
      }
    } catch (error) {
      console.error('Ошибка при входе:', error);
    }
  }, [onLogin]);

  return (
    <div className="form-container">
      <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Вход в систему</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            {...register('email')}
            className={errors.email ? 'error' : ''}
            placeholder="Введите email"
          />
          {errors.email && (
            <div className="error-message">{errors.email.message}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="password">Пароль:</label>
          <input
            type="password"
            id="password"
            {...register('password')}
            className={errors.password ? 'error' : ''}
            placeholder="Введите пароль"
          />
          {errors.password && (
            <div className="error-message">{errors.password.message}</div>
          )}
        </div>

        <button
          type="submit"
          className="btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Вход...' : 'Войти'}
        </button>
      </form>

      <div className="toggle-auth">
        <p>
          Нет аккаунта?{' '}
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitchToRegister(); }}>
            Зарегистрироваться
          </a>
        </p>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '4px', fontSize: '14px' }}>
        <strong>Тестовые аккаунты:</strong><br/>
        <strong>Админ:</strong> admin@example.com / admin123<br/>
        <strong>Пользователь:</strong> user@example.com / user123
      </div>
    </div>
  );
};

export default LoginForm;
