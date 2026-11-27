import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from './AuthContext';

const email = yup.string().email('Введите корректный email').required('Email обязателен');
const password = yup
  .string()
  .min(6, 'Пароль должен содержать минимум 6 символов')
  .required('Пароль обязателен');

const MODES = {
  login: {
    title: 'Вход в систему',
    submit: 'Войти',
    switchText: 'Нет аккаунта?',
    switchLink: 'Зарегистрироваться',
    schema: yup.object({ email, password }),
    fields: [
      ['email', 'Email', 'email'],
      ['password', 'Пароль', 'password'],
    ],
  },
  register: {
    title: 'Регистрация',
    submit: 'Зарегистрироваться',
    switchText: 'Уже есть аккаунт?',
    switchLink: 'Войти',
    schema: yup.object({
      name: yup
        .string()
        .min(2, 'Имя должно содержать минимум 2 символа')
        .required('Имя обязательно'),
      email,
      password,
      confirmPassword: yup
        .string()
        .oneOf([yup.ref('password')], 'Пароли должны совпадать')
        .required('Подтверждение пароля обязательно'),
    }),
    fields: [
      ['name', 'Имя', 'text'],
      ['email', 'Email', 'email'],
      ['password', 'Пароль', 'password'],
      ['confirmPassword', 'Подтвердите пароль', 'password'],
    ],
  },
};

const AuthForm = ({ mode, onSwitch }) => {
  const { title, submit, switchText, switchLink, schema, fields } = MODES[mode];
  const { login, register: signUp } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = useCallback(
    (data) => {
      const result =
        mode === 'login'
          ? login(data.email, data.password)
          : signUp(data.name, data.email, data.password);

      if (!result.success) {
        setError('root.server', { message: result.error });
      }
    },
    [mode, login, signUp, setError]
  );

  return (
    <div className="card auth">
      <h2>{title}</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {fields.map(([name, label, type]) => (
          <div className="form-group" key={name}>
            <label htmlFor={name}>{label}:</label>
            <input
              id={name}
              type={type}
              placeholder={label}
              className={errors[name] ? 'invalid' : ''}
              {...register(name)}
            />
            {errors[name] && <div className="error-message">{errors[name].message}</div>}
          </div>
        ))}

        {errors.root?.server && (
          <div className="banner error">{errors.root.server.message}</div>
        )}

        <button type="submit" className="btn" disabled={isSubmitting}>
          {submit}
        </button>
      </form>

      <p className="switch">
        {switchText}{' '}
        <button type="button" className="link" onClick={onSwitch}>
          {switchLink}
        </button>
      </p>

      {mode === 'login' && (
        <p className="hint">
          Тестовые аккаунты:
          <br />
          admin@example.com / admin123
          <br />
          user@example.com / user123
        </p>
      )}
    </div>
  );
};

export default AuthForm;
