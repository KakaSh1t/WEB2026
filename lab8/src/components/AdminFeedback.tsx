import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Block, Delete, MarkEmailRead, MarkEmailUnread, Reply } from '@mui/icons-material';
import { adminFeedbackApi, errorMessage, usersApi } from '../api';
import { useAppSelector } from '../store';
import { Feedback } from '../types';
import { ConfirmDialog } from './Layout';

const formatDate = (s: string) => new Date(s).toLocaleString('ru-RU');

const AdminFeedback: React.FC = () => {
  const me = useAppSelector((s) => s.auth.user);

  const [items, setItems] = useState<Feedback[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [readFilter, setReadFilter] = useState('');
  const [resolvedFilter, setResolvedFilter] = useState('');

  const [reply, setReply] = useState<Feedback | null>(null);
  const [replyText, setReplyText] = useState('');
  const [confirm, setConfirm] = useState<{ type: 'delete' | 'block'; item: Feedback } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminFeedbackApi.list({
        page: page + 1,
        limit: perPage,
        isRead: readFilter || undefined,
        isResolved: resolvedFilter || undefined,
      });
      setItems(res.data);
      setTotal(res.total);
    } catch (e) {
      setError(errorMessage(e, 'Ошибка загрузки обратной связи'));
    } finally {
      setLoading(false);
    }
  }, [page, perPage, readFilter, resolvedFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>, fallback: string) => {
    try {
      await action();
      await load();
    } catch (e) {
      setError(errorMessage(e, fallback));
    }
  };

  const sendReply = async () => {
    if (!reply || !replyText.trim()) return;
    const { id } = reply;
    setReply(null);
    await run(() => adminFeedbackApi.respond(id, replyText.trim()), 'Ошибка отправки ответа');
  };

  const confirmAction = async () => {
    if (!confirm) return;
    const { type, item } = confirm;
    setConfirm(null);
    if (type === 'delete') await run(() => adminFeedbackApi.remove(item.id), 'Ошибка удаления');
    else await run(() => usersApi.block(item.user.id), 'Ошибка блокировки пользователя');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Прочитано</InputLabel>
          <Select
            value={readFilter}
            label="Прочитано"
            onChange={(e) => {
              setReadFilter(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="true">Прочитано</MenuItem>
            <MenuItem value="false">Непрочитано</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Статус</InputLabel>
          <Select
            value={resolvedFilter}
            label="Статус"
            onChange={(e) => {
              setResolvedFilter(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="true">Решено</MenuItem>
            <MenuItem value="false">В работе</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
          Обращений не найдено
        </Typography>
      ) : (
        <Stack spacing={2}>
          {items.map((item) => (
            <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography fontWeight="bold" noWrap>
                    {item.user?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                    {formatDate(item.createdAt)}
                  </Typography>
                  <Typography sx={{ wordBreak: 'break-word', mb: 1 }}>{item.message}</Typography>
                  <Stack direction="row" spacing={1}>
                    <Chip size="small" variant="outlined" label={item.isRead ? 'Прочитано' : 'Новое'} color={item.isRead ? 'success' : 'default'} />
                    <Chip size="small" variant="outlined" label={item.isResolved ? 'Решено' : 'В работе'} color={item.isResolved ? 'primary' : 'warning'} />
                  </Stack>
                  {item.response && (
                    <Box sx={{ mt: 2, pl: 1.5, borderLeft: 3, borderColor: 'var(--accent)' }}>
                      <Typography variant="caption" sx={{ color: 'var(--accent)' }}>
                        Ваш ответ
                      </Typography>
                      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                        {item.response}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
                  <Tooltip title={item.isRead ? 'Отметить непрочитанным' : 'Отметить прочитанным'}>
                    <IconButton size="small" onClick={() => run(() => adminFeedbackApi.markRead(item.id, !item.isRead), 'Ошибка смены статуса')}>
                      {item.isRead ? <MarkEmailRead fontSize="small" /> : <MarkEmailUnread fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Ответить">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setReply(item);
                        setReplyText(item.response || '');
                      }}
                    >
                      <Reply fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Заблокировать автора">
                    <span>
                      <IconButton
                        size="small"
                        disabled={item.user?.id === me?.id || !item.user?.isActive}
                        onClick={() => setConfirm({ type: 'block', item })}
                      >
                        <Block fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Удалить">
                    <IconButton size="small" color="error" onClick={() => setConfirm({ type: 'delete', item })}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}

      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={perPage}
        rowsPerPageOptions={[5, 10, 25]}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => {
          setPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        labelRowsPerPage="На странице:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} из ${count}`}
      />

      <Dialog open={!!reply} onClose={() => setReply(null)} fullWidth maxWidth="sm">
        <DialogTitle>Ответ на обращение</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {reply?.user?.name}: {reply?.message}
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            label="Ваш ответ"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReply(null)}>Отмена</Button>
          <Button variant="contained" onClick={sendReply} disabled={!replyText.trim()}>
            Отправить
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.type === 'delete' ? 'Удаление обращения' : 'Блокировка автора'}
        text={
          confirm?.type === 'delete'
            ? 'Удалить это обращение? Это действие нельзя отменить.'
            : `Заблокировать пользователя "${confirm?.item.user?.name}"?`
        }
        confirmLabel={confirm?.type === 'delete' ? 'Удалить' : 'Заблокировать'}
        onConfirm={confirmAction}
        onClose={() => setConfirm(null)}
      />
    </Box>
  );
};

export default AdminFeedback;
