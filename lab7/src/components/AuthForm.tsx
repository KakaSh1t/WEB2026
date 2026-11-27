import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { clearAuthError, loginUser, registerUser, useAppDispatch, useAppSelector } from '../store';
import { Page, Section } from './Layout';

const emptyForm = { name: '', email: '', password: '', confirm: '' };

const AuthForm: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const isLogin = mode === 'login';
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!isLogin && form.name.trim().length < 2) e.name = 'Имя должно содержать минимум 2 символа';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Введите корректный email';
    if (form.password.length < 6) e.password = 'Пароль должен содержать минимум 6 символов';
    if (!isLogin && form.password !== form.confirm) e.confirm = 'Пароли не совпадают';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const email = form.email.trim();
    const result = isLogin
      ? await dispatch(loginUser({ email, password: form.password }))
      : await dispatch(registerUser({ name: form.name.trim(), email, password: form.password }));
    if (result.meta.requestStatus === 'fulfilled') navigate('/');
  };

  const field = (name: keyof typeof emptyForm, label: string, type = 'text') => (
    <TextField
      fullWidth
      margin="normal"
      name={name}
      label={label}
      type={type}
      value={form[name]}
      onChange={handleChange}
      error={!!errors[name]}
      helperText={errors[name]}
      disabled={loading}
    />
  );

  return (
    <Page title={isLogin ? 'Вход в систему' : 'Регистрация'} size="sm">
      <Section>
        {error && (
          <Alert severity="error" sx={{ mb: 1 }}>
            {error}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          {!isLogin && field('name', 'Имя')}
          {field('email', 'Email', 'email')}
          {field('password', 'Пароль', 'password')}
          {!isLogin && field('confirm', 'Подтвердите пароль', 'password')}

          <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ mt: 2, py: 1.2 }}>
            {isLogin ? (loading ? 'Вход...' : 'Войти') : loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
          <Button fullWidth sx={{ mt: 1 }} onClick={() => navigate(isLogin ? '/register' : '/login')}>
            {isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
          </Button>
        </Box>
        {isLogin && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
            Тестовые данные: admin@example.com / admin123 или user@example.com / user123
          </Typography>
        )}
      </Section>
    </Page>
  );
};

export default AuthForm;
