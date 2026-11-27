import React, { useEffect, useRef, useState } from 'react';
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
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { AdminPanelSettings, Block, Delete, DragIndicator, Edit, LockOpen, Person, Search } from '@mui/icons-material';
import { useColumnOrder, useSortBy, useTable } from 'react-table';
import { errorMessage, usersApi } from '../api';
import { useAppSelector } from '../store';
import { User } from '../types';
import { ConfirmDialog } from './Layout';

const PAGE_SIZE = 20;

const dateCell = ({ value }: any) => (value ? new Date(value).toLocaleDateString('ru-RU') : '-');

// Колонки react-table (объявлены один раз, чтобы ссылка на массив была стабильной)
const columns = [
  {
    id: 'name',
    Header: 'Имя',
    accessor: 'name',
    minWidth: 160,
    Cell: ({ value, row }: any) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {row.original.role === 'admin' ? (
          <AdminPanelSettings color="error" fontSize="small" />
        ) : (
          <Person color="action" fontSize="small" />
        )}
        {value}
      </Box>
    ),
  },
  { id: 'email', Header: 'Email', accessor: 'email', minWidth: 200 },
  {
    id: 'role',
    Header: 'Роль',
    accessor: 'role',
    minWidth: 130,
    Cell: ({ value }: any) => (
      <Chip
        size="small"
        variant="outlined"
        label={value === 'admin' ? 'Админ' : 'Пользователь'}
        color={value === 'admin' ? 'error' : 'primary'}
      />
    ),
  },
  {
    id: 'isActive',
    Header: 'Статус',
    accessor: 'isActive',
    minWidth: 130,
    Cell: ({ value }: any) => (
      <Chip
        size="small"
        variant="outlined"
        label={value ? 'Активен' : 'Заблокирован'}
        color={value ? 'success' : 'error'}
      />
    ),
  },
  { id: 'lastLogin', Header: 'Последний вход', accessor: 'lastLogin', minWidth: 140, Cell: dateCell },
  { id: 'createdAt', Header: 'Регистрация', accessor: 'createdAt', minWidth: 130, Cell: dateCell },
];

const UsersTable: React.FC = () => {
  const theme = useTheme();
  const me = useAppSelector((s) => s.auth.user);

  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const [editUser, setEditUser] = useState<User | null>(null);
  const [confirm, setConfirm] = useState<{ type: 'delete' | 'block'; user: User } | null>(null);

  const loadingRef = useRef(false);
  const requestRef = useRef(0);
  const dragRef = useRef<string | null>(null);

  const table: any = useTable(
    {
      columns,
      data: users,
      manualSortBy: true, // сортировку выполняет сервер
      disableMultiSort: true,
      disableSortRemove: true,
      autoResetSortBy: false,
      initialState: { sortBy: [{ id: 'createdAt', desc: true }] },
    } as any,
    useSortBy,
    useColumnOrder
  );
  const { getTableProps, headerGroups, rows, prepareRow, allColumns, setColumnOrder, state } = table;
  const sortId: string = state.sortBy[0]?.id ?? 'createdAt';
  const sortDesc: boolean = state.sortBy[0]?.desc ?? true;

  // Поиск с задержкой, чтобы не слать запрос на каждую букву
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [sortId, sortDesc, role, status]);

  // Загрузка: page=1 заменяет список, page>1 дописывает в конец
  useEffect(() => {
    const id = ++requestRef.current;
    loadingRef.current = true;
    setLoading(true);
    setError('');
    usersApi
      .list({
        page,
        limit: PAGE_SIZE,
        sortBy: sortId,
        sortDirection: sortDesc ? 'desc' : 'asc',
        search: query || undefined,
        role: role || undefined,
        isActive: status || undefined,
      })
      .then((res) => {
        if (id !== requestRef.current) return;
        setUsers((prev) => (page === 1 ? res.data : [...prev, ...res.data]));
        setTotal(res.total);
      })
      .catch((e) => {
        if (id === requestRef.current) setError(errorMessage(e, 'Ошибка загрузки пользователей'));
      })
      .finally(() => {
        if (id !== requestRef.current) return;
        loadingRef.current = false;
        setLoading(false);
      });
  }, [page, sortId, sortDesc, query, role, status, reloadKey]);

  const reload = () => {
    setPage(1);
    setReloadKey((k) => k + 1);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (nearBottom && !loadingRef.current && users.length < total) {
      loadingRef.current = true;
      setPage((p) => p + 1);
    }
  };

  // Перетаскивание колонок
  const handleDrop = (targetId: string) => {
    const sourceId = dragRef.current;
    dragRef.current = null;
    if (!sourceId || sourceId === targetId) return;
    const order: string[] = allColumns.map((c: any) => c.id);
    order.splice(order.indexOf(sourceId), 1);
    order.splice(order.indexOf(targetId), 0, sourceId);
    setColumnOrder(order);
  };

  const run = async (action: () => Promise<unknown>, fallback: string) => {
    try {
      await action();
      reload();
    } catch (e) {
      setError(errorMessage(e, fallback));
    }
  };

  const confirmAction = async () => {
    if (!confirm) return;
    const { type, user } = confirm;
    setConfirm(null);
    if (type === 'delete') await run(() => usersApi.remove(user.id), 'Ошибка удаления пользователя');
    else await run(() => (user.isActive ? usersApi.block(user.id) : usersApi.unblock(user.id)), 'Ошибка смены статуса');
  };

  const saveEdit = async () => {
    if (!editUser) return;
    const { id, role: newRole, isActive } = editUser;
    setEditUser(null);
    await run(() => usersApi.update(id, { role: newRole, isActive }), 'Ошибка обновления пользователя');
  };

  // Первая колонка закреплена при горизонтальной прокрутке (мобильные)
  const sticky = (first: boolean, head: boolean): React.CSSProperties =>
    first
      ? { position: 'sticky', left: 0, zIndex: head ? 4 : 2, backgroundColor: theme.palette.background.paper }
      : {};

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <TextField
          size="small"
          placeholder="Поиск по имени или email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
          sx={{ flex: '1 1 220px' }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Роль</InputLabel>
          <Select value={role} label="Роль" onChange={(e) => setRole(e.target.value)}>
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="admin">Админ</MenuItem>
            <MenuItem value="user">Пользователь</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Статус</InputLabel>
          <Select value={status} label="Статус" onChange={(e) => setStatus(e.target.value)}>
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="true">Активные</MenuItem>
            <MenuItem value="false">Заблокированные</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper variant="outlined">
        <TableContainer sx={{ maxHeight: 520, overflow: 'auto' }} onScroll={handleScroll}>
          <Table stickyHeader size="small" {...getTableProps()} sx={{ minWidth: 900 }}>
            <TableHead>
              {headerGroups.map((group: any) => (
                <TableRow {...group.getHeaderGroupProps()}>
                  {group.headers.map((column: any, index: number) => (
                    <TableCell
                      {...column.getHeaderProps(column.getSortByToggleProps())}
                      draggable
                      onDragStart={() => {
                        dragRef.current = column.id;
                      }}
                      onDragOver={(e: React.DragEvent) => e.preventDefault()}
                      onDrop={() => handleDrop(column.id)}
                      sortDirection={column.isSorted ? (column.isSortedDesc ? 'desc' : 'asc') : false}
                      style={{ minWidth: column.minWidth, whiteSpace: 'nowrap', cursor: 'grab', ...sticky(index === 0, true) }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <DragIndicator fontSize="small" sx={{ color: 'text.disabled' }} />
                        <TableSortLabel active={column.isSorted} direction={column.isSortedDesc ? 'desc' : 'asc'}>
                          {column.render('Header')}
                        </TableSortLabel>
                      </Box>
                    </TableCell>
                  ))}
                  <TableCell align="right">Действия</TableCell>
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {rows.map((row: any) => {
                prepareRow(row);
                const user: User = row.original;
                const self = user.id === me?.id;
                return (
                  <TableRow {...row.getRowProps()} hover>
                    {row.cells.map((cell: any, index: number) => (
                      <TableCell
                        {...cell.getCellProps()}
                        style={{ minWidth: cell.column.minWidth, ...sticky(index === 0, false) }}
                      >
                        {cell.render('Cell')}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Изменить">
                        <span>
                          <IconButton size="small" disabled={self} onClick={() => setEditUser(user)}>
                            <Edit fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={user.isActive ? 'Заблокировать' : 'Разблокировать'}>
                        <span>
                          <IconButton size="small" disabled={self} onClick={() => setConfirm({ type: 'block', user })}>
                            {user.isActive ? <Block fontSize="small" /> : <LockOpen fontSize="small" />}
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Удалить">
                        <span>
                          <IconButton size="small" color="error" disabled={self} onClick={() => setConfirm({ type: 'delete', user })}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <CircularProgress size={28} />
            </Box>
          )}
        </TableContainer>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', p: 1.5 }}>
          Загружено {users.length} из {total}. Заголовки можно перетаскивать.
        </Typography>
      </Paper>

      <Dialog open={!!editUser} onClose={() => setEditUser(null)} fullWidth maxWidth="xs">
        <DialogTitle>Изменить пользователя</DialogTitle>
        <DialogContent>
          {editUser && (
            <Box sx={{ pt: 1 }}>
              <Typography gutterBottom>
                {editUser.name} ({editUser.email})
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={editUser.role === 'admin'}
                    onChange={(e) => setEditUser({ ...editUser, role: e.target.checked ? 'admin' : 'user' })}
                  />
                }
                label="Администратор"
              />
              <FormControlLabel
                control={
                  <Switch checked={editUser.isActive} onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })} />
                }
                label="Активен"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditUser(null)}>Отмена</Button>
          <Button variant="contained" onClick={saveEdit}>
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.type === 'delete' ? 'Удаление пользователя' : confirm?.user.isActive ? 'Блокировка' : 'Разблокировка'}
        text={
          confirm?.type === 'delete'
            ? `Удалить пользователя "${confirm?.user.name}"? Это действие нельзя отменить.`
            : `${confirm?.user.isActive ? 'Заблокировать' : 'Разблокировать'} пользователя "${confirm?.user.name}"?`
        }
        confirmLabel={confirm?.type === 'delete' ? 'Удалить' : confirm?.user.isActive ? 'Заблокировать' : 'Разблокировать'}
        color={confirm?.type === 'block' && !confirm.user.isActive ? 'primary' : 'error'}
        onConfirm={confirmAction}
        onClose={() => setConfirm(null)}
      />
    </Box>
  );
};

export default UsersTable;
