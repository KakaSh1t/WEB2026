import React, { useEffect, useState } from 'react';
import { Alert, Avatar, Box, Button, Chip, Divider, Stack, TextField, Typography } from '@mui/material';
import { Cancel, Edit, Save } from '@mui/icons-material';
import { clearAuthError, updateProfile, useAppDispatch, useAppSelector } from '../store';
import { Page, Section } from '../components/Layout';

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector((s) => s.auth);

  const initial = {
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  };
  const [form, setForm] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  if (!user) return <Alert severity="warning">Необходимо войти в систему</Alert>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleCancel = () => {
    setForm(initial);
    setEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(
      updateProfile({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() })
    );
    const ok = result.meta.requestStatus === 'fulfilled';
    setMessage({ type: ok ? 'success' : 'error', text: ok ? 'Профиль успешно обновлён!' : 'Ошибка при обновлении профиля' });
    if (ok) setEditing(false);
    setTimeout(() => setMessage(null), 3000);
  };

  const field = (name: keyof typeof form, label: string, type = 'text') => (
    <TextField
      fullWidth
      name={name}
      label={label}
      type={type}
      value={form[name]}
      onChange={handleChange}
      disabled={!editing}
      required={name !== 'phone'}
    />
  );

  return (
    <Page title="О себе">
      <Section>
        {message && (
          <Alert severity={message.type} sx={{ mb: 2 }}>
            {message.text}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
            <Box sx={{ textAlign: 'center', minWidth: { md: 180 } }}>
              <Avatar sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'var(--accent)', color: 'var(--on-accent)', fontSize: '2.5rem' }}>
                {user.name.charAt(0).toUpperCase()}
              </Avatar>
              <Typography fontWeight="bold" noWrap>
                {user.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom noWrap>
                {user.email}
              </Typography>
              <Stack direction="row" spacing={1} justifyContent="center">
                <Chip label="Активный" color="success" size="small" />
                <Chip label={user.role === 'admin' ? 'Админ' : 'Пользователь'} size="small" />
              </Stack>
            </Box>

            <Stack spacing={2} sx={{ flex: 1 }}>
              {field('name', 'Имя')}
              {field('email', 'Email', 'email')}
              {field('phone', 'Телефон')}
            </Stack>
          </Box>

          <Divider sx={{ my: 3 }} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mb: 2 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                ID пользователя
              </Typography>
              <Typography fontFamily="monospace">{user.id}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Дата регистрации
              </Typography>
              <Typography>
                {new Date(user.createdAt).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' })}
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            {editing ? (
              <>
                <Button variant="outlined" startIcon={<Cancel />} onClick={handleCancel} disabled={loading}>
                  Отмена
                </Button>
                <Button type="submit" variant="contained" startIcon={<Save />} disabled={loading}>
                  {loading ? 'Сохранение...' : 'Сохранить'}
                </Button>
              </>
            ) : (
              <Button variant="outlined" startIcon={<Edit />} onClick={() => setEditing(true)}>
                Редактировать
              </Button>
            )}
          </Stack>
        </Box>
      </Section>
    </Page>
  );
};

export default ProfilePage;
