import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, IconButton, Paper, Stack, TextField, Typography } from '@mui/material';
import { Delete } from '@mui/icons-material';
import { createFeedback, deleteFeedback, fetchFeedback, useAppDispatch, useAppSelector } from '../store';

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const FeedbackForm: React.FC<{ onSent?: () => void }> = ({ onSent }) => {
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      setError('Сообщение должно содержать минимум 10 символов');
      return;
    }
    setSending(true);
    const result = await dispatch(createFeedback(message.trim()));
    setSending(false);
    if (result.meta.requestStatus === 'fulfilled') {
      setMessage('');
      setError('');
      setSent(true);
      onSent?.();
    } else {
      setError((result.payload as string) || 'Ошибка отправки');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {sent && !error && !message && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Отзыв успешно отправлен!
        </Alert>
      )}
      <TextField
        fullWidth
        multiline
        minRows={5}
        label="Ваш отзыв"
        placeholder="Расскажите о своём опыте использования сервиса..."
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          setError('');
        }}
        error={!!error}
        helperText={error}
        disabled={sending}
      />
      <Button type="submit" variant="contained" disabled={sending} sx={{ mt: 2 }}>
        {sending ? 'Отправка...' : 'Отправить отзыв'}
      </Button>
    </Box>
  );
};

export const FeedbackList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((s) => s.feedback);
  const user = useAppSelector((s) => s.auth.user);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    dispatch(fetchFeedback());
  }, [dispatch]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    const result = await dispatch(deleteFeedback(id));
    setActionError(result.meta.requestStatus === 'rejected' ? (result.payload as string) : '');
  };

  if (loading && items.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => dispatch(fetchFeedback())}>
            Повторить
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  if (items.length === 0) {
    return (
      <Typography color="text.secondary" align="center" sx={{ py: 2 }}>
        Пока нет отзывов. Будьте первым!
      </Typography>
    );
  }

  return (
    <Stack spacing={2}>
      {actionError && <Alert severity="error">{actionError}</Alert>}
      {items.map((item) => (
        <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight="bold" noWrap>
                {item.user?.name || 'Неизвестный пользователь'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatDate(item.createdAt)}
              </Typography>
            </Box>
            {user?.id === item.user?.id && (
              <IconButton size="small" color="error" aria-label="Удалить отзыв" onClick={() => handleDelete(item.id)}>
                <Delete fontSize="small" />
              </IconButton>
            )}
          </Box>
          <Typography sx={{ wordBreak: 'break-word' }}>{item.message}</Typography>
        </Paper>
      ))}
    </Stack>
  );
};
