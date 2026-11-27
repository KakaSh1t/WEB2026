import { ChangeEvent, FormEvent, ReactNode, useEffect, useState } from 'react';
import { User } from '../api';
import {
  clearError,
  clearFeedbackError,
  createFeedback,
  loginUser,
  registerUser,
  updateProfile,
  useAppDispatch,
  useAppSelector,
} from '../store';

type Errors = Record<string, string>;

/* ---------- валидация ---------- */

const nameError = (value: string) =>
  !value.trim()
    ? 'Имя обязательно'
    : value.trim().length < 2
    ? 'Имя должно содержать минимум 2 символа'
    : '';

const emailError = (value: string) =>
  !value.trim()
    ? 'Email обязателен'
    : !/\S+@\S+\.\S+/.test(value)
    ? 'Введите корректный email'
    : '';

const passwordError = (value: string) =>
  !value
    ? 'Пароль обязателен'
    : value.length < 6
    ? 'Пароль должен содержать минимум 6 символов'
    : '';

const messageError = (value: string) =>
  !value.trim()
    ? 'Сообщение обязательно'
    : value.trim().length < 10
    ? 'Сообщение должно содержать минимум 10 символов'
    : '';

/* ---------- общие хуки и компоненты ---------- */

const useForm = <T extends Record<string, string>>(
  initial: T,
  validate: (values: T) => Errors
) => {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const isValid = () => {
    const found = Object.fromEntries(Object.entries(validate(values)).filter(([, text]) => text));
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const reset = (next: T) => {
    setValues(next);
    setErrors({});
  };

  return { values, errors, onChange, isValid, reset };
};

const useClearErrorOnMount = (clear: () => { type: string }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(clear());
  }, [dispatch, clear]);
};

interface FieldProps {
  label: string;
  name: string;
  value: string;
  onChange?: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  multiline?: boolean;
}

const Field = ({ label, error, multiline, type = 'text', ...props }: FieldProps) => {
  const inputProps = {
    ...props,
    id: props.name,
    className: error ? 'field__input field__input--error' : 'field__input',
  };

  return (
    <div className="field">
      <label htmlFor={props.name}>{label}</label>
      {multiline ? <textarea rows={6} {...inputProps} /> : <input type={type} {...inputProps} />}
      {error && <span className="field__error">{error}</span>}
    </div>
  );
};

interface FormCardProps {
  title: string;
  subtitle?: string;
  error: string | null;
  onSubmit: (e: FormEvent) => void;
  actions: ReactNode;
  children: ReactNode;
}

const FormCard = ({ title, subtitle, error, onSubmit, actions, children }: FormCardProps) => (
  <div className="card card--narrow">
    <h3>{title}</h3>
    {subtitle && <p className="muted">{subtitle}</p>}
    {error && <div className="alert alert--error">{error}</div>}
    <form onSubmit={onSubmit}>
      {children}
      <div className="buttons">{actions}</div>
    </form>
  </div>
);

const TestCredentials = ({ lines }: { lines: [string, string][] }) => (
  <div className="hint">
    <h4>Тестовые данные:</h4>
    {lines.map(([label, value]) => (
      <p key={label}>
        <strong>{label}:</strong> {value}
      </p>
    ))}
  </div>
);

/* ---------- формы ---------- */

export const LoginForm = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const form = useForm({ email: '', password: '' }, (v) => ({
    email: emailError(v.email),
    password: passwordError(v.password),
  }));

  useClearErrorOnMount(clearError);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.isValid()) dispatch(loginUser(form.values));
  };

  return (
    <>
      <FormCard
        title="Вход в систему"
        subtitle="Войдите в свою учетную запись"
        error={error}
        onSubmit={handleSubmit}
        actions={
          <button type="submit" className="btn btn--primary" disabled={isLoading}>
            {isLoading ? 'Вход...' : 'Войти'}
          </button>
        }
      >
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="Введите email"
          value={form.values.email}
          error={form.errors.email}
          onChange={form.onChange}
          disabled={isLoading}
        />
        <Field
          label="Пароль"
          name="password"
          type="password"
          placeholder="Введите пароль"
          value={form.values.password}
          error={form.errors.password}
          onChange={form.onChange}
          disabled={isLoading}
        />
      </FormCard>
      <div className="card--narrow">
        <TestCredentials
          lines={[
            ['Email', 'admin@example.com'],
            ['Пароль', 'admin123'],
          ]}
        />
      </div>
    </>
  );
};

export const RegisterForm = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const form = useForm({ name: '', email: '', password: '', confirmPassword: '' }, (v) => ({
    name: nameError(v.name),
    email: emailError(v.email),
    password: passwordError(v.password),
    confirmPassword: !v.confirmPassword
      ? 'Подтвердите пароль'
      : v.password !== v.confirmPassword
      ? 'Пароли не совпадают'
      : '',
  }));

  useClearErrorOnMount(clearError);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.isValid()) return;

    const { name, email, password } = form.values;
    dispatch(registerUser({ name: name.trim(), email: email.trim(), password }));
  };

  return (
    <>
      <FormCard
        title="Регистрация"
        subtitle="Создайте новую учетную запись"
        error={error}
        onSubmit={handleSubmit}
        actions={
          <button type="submit" className="btn btn--primary" disabled={isLoading}>
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        }
      >
        <Field
          label="Имя"
          name="name"
          placeholder="Введите ваше имя"
          value={form.values.name}
          error={form.errors.name}
          onChange={form.onChange}
          disabled={isLoading}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="Введите email"
          value={form.values.email}
          error={form.errors.email}
          onChange={form.onChange}
          disabled={isLoading}
        />
        <Field
          label="Пароль"
          name="password"
          type="password"
          placeholder="Введите пароль (минимум 6 символов)"
          value={form.values.password}
          error={form.errors.password}
          onChange={form.onChange}
          disabled={isLoading}
        />
        <Field
          label="Подтвердите пароль"
          name="confirmPassword"
          type="password"
          placeholder="Повторите пароль"
          value={form.values.confirmPassword}
          error={form.errors.confirmPassword}
          onChange={form.onChange}
          disabled={isLoading}
        />
      </FormCard>
      <div className="card--narrow">
        <TestCredentials
          lines={[
            ['Имя', 'Тест Пользователь'],
            ['Email', 'test@example.com'],
            ['Пароль', 'admin123'],
          ]}
        />
      </div>
    </>
  );
};

export const FeedbackForm = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.feedback);
  const form = useForm({ message: '' }, (v) => ({ message: messageError(v.message) }));

  useClearErrorOnMount(clearFeedbackError);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.isValid()) return;

    const result = await dispatch(createFeedback(form.values.message.trim()));
    if (createFeedback.fulfilled.match(result)) {
      form.reset({ message: '' });
      alert('Отзыв успешно отправлен!');
    }
  };

  return (
    <FormCard
      title="Оставить отзыв"
      subtitle="Поделитесь своим мнением о нашем сервисе"
      error={error}
      onSubmit={handleSubmit}
      actions={
        <button type="submit" className="btn btn--primary" disabled={isLoading}>
          {isLoading ? 'Отправка...' : 'Отправить отзыв'}
        </button>
      }
    >
      <Field
        label="Ваш отзыв"
        name="message"
        multiline
        placeholder="Расскажите о своем опыте использования нашего сервиса..."
        value={form.values.message}
        error={form.errors.message}
        onChange={form.onChange}
        disabled={isLoading}
      />
    </FormCard>
  );
};

export const ProfileForm = ({ user }: { user: User }) => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const initial = { name: user.name, email: user.email, phone: user.phone || '' };
  const form = useForm(initial, (v) => ({
    name: nameError(v.name),
    email: emailError(v.email),
  }));

  useClearErrorOnMount(clearError);

  const handleEdit = () => {
    setIsSaved(false);
    setIsEditing(true);
  };

  const handleCancel = () => {
    form.reset(initial);
    setIsEditing(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.isValid()) return;

    const { name, email, phone } = form.values;
    const result = await dispatch(
      updateProfile({ name: name.trim(), email: email.trim(), phone: phone.trim() })
    );

    if (updateProfile.fulfilled.match(result)) {
      setIsEditing(false);
      setIsSaved(true);
    }
  };

  return (
    <FormCard
      title="Мой профиль"
      error={error}
      onSubmit={handleSubmit}
      actions={
        isEditing ? (
          <>
            <button key="save" type="submit" className="btn btn--success" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button
              key="cancel"
              type="button"
              className="btn btn--secondary"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Отмена
            </button>
          </>
        ) : (
          <button key="edit" type="button" className="btn btn--primary" onClick={handleEdit}>
            Редактировать
          </button>
        )
      }
    >
      {isSaved && <div className="alert alert--success">Профиль успешно обновлен!</div>}
      <Field
        label="Имя"
        name="name"
        value={form.values.name}
        error={form.errors.name}
        onChange={form.onChange}
        disabled={!isEditing}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        value={form.values.email}
        error={form.errors.email}
        onChange={form.onChange}
        disabled={!isEditing}
      />
      <Field
        label="Телефон"
        name="phone"
        type="tel"
        placeholder="+7 (999) 123-45-67"
        value={form.values.phone}
        onChange={form.onChange}
        disabled={!isEditing}
      />
      <Field label="ID пользователя" name="id" value={String(user.id)} disabled />
      <Field
        label="Дата регистрации"
        name="createdAt"
        value={new Date(user.createdAt).toLocaleDateString('ru-RU', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
        disabled
      />
    </FormCard>
  );
};
