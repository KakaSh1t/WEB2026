import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CircularProgress, Box, Divider, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, AppBar, BottomNavigation, BottomNavigationAction, Button, Container, IconButton, Paper, Tooltip, SxProps, Theme, TablePagination, Chip, TextField, MenuItem, FormControl, InputLabel, Select, Dialog, DialogTitle, DialogContent, DialogActions, Card, CardContent, ListItemAvatar, Avatar, Alert, Badge, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Switch, FormControlLabel, useTheme } from '@mui/material';
import { Article, Assignment, Build, Code, Dashboard, Feedback, Home, Palette, Person, Storage, Web, AdminPanelSettings, DarkMode, KeyboardArrowUp, LightMode, Login, Logout, Menu as MenuIcon, Reply as ReplyIcon, MarkEmailRead as ReadIcon, MarkEmailUnread as UnreadIcon, Delete as DeleteIcon, Search as SearchIcon, Clear as ClearIcon, Person as PersonIcon, Block as BlockIcon, Edit as EditIcon, AdminPanelSettings as AdminIcon, DragIndicator as DragIcon } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTable, useSortBy, useColumnOrder } from 'react-table';

import { RootState, AppDispatch, fetchFeedback, deleteFeedback, createFeedback, loginUser, registerUser, logout } from './store';
import { clearAuthError, clearFeedbackError } from './store';
import { User, AdminFeedback, FeedbackForm } from './types';
import { feedbackService, usersService } from './services';

interface DrawerMenuProps {
  open: boolean;
  onClose: () => void;
}

const labWorks = [
  { path: '/labs/lab1', title: 'Лабораторная работа 1', icon: <Code /> },
  { path: '/labs/lab2', title: 'Лабораторная работа 2', icon: <Web /> },
  { path: '/labs/lab3', title: 'Лабораторная работа 3', icon: <Dashboard /> },
  { path: '/labs/lab4', title: 'Лабораторная работа 4', icon: <Palette /> },
  { path: '/labs/lab5', title: 'Лабораторная работа 5', icon: <Build /> },
  { path: '/labs/lab6', title: 'Лабораторная работа 6', icon: <Storage /> },
  { path: '/labs/lab7', title: 'Лабораторная работа 7', icon: <Assignment /> },
  { path: '/labs/lab9', title: 'Лабораторная работа 9', icon: <Article /> },
];

const sitePages = [
  { path: '/', title: 'Главная', icon: <Home /> },
  { path: '/posts', title: 'Посты', icon: <Article /> },
  { path: '/profile', title: 'Профиль', icon: <Person /> },
  { path: '/feedback', title: 'Отзывы', icon: <Feedback /> },
];

const DrawerMenu: React.FC<DrawerMenuProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        width: 280,
        '& .MuiDrawer-paper': { width: 280, boxSizing: 'border-box' },
      }}
    >
      <Toolbar />
      <Box sx={{ overflowY: 'auto', p: 1 }}>
        <Typography variant="subtitle1" fontWeight="bold" sx={{ px: 2, py: 1 }}>
          Лабораторные работы
        </Typography>
        <List dense>
          {labWorks.map((lab) => (
            <ListItem key={lab.path} disablePadding>
              <ListItemButton
                selected={location.pathname === lab.path}
                onClick={() => handleNavigation(lab.path)}
              >
                <ListItemIcon>{lab.icon}</ListItemIcon>
                <ListItemText primary={lab.title} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 1 }} />
        <List dense>
          {sitePages.map((page) => (
            <ListItem key={page.path} disablePadding>
              <ListItemButton
                selected={location.pathname === page.path}
                onClick={() => handleNavigation(page.path)}
              >
                <ListItemIcon>{page.icon}</ListItemIcon>
                <ListItemText primary={page.title} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const navSx = (active: boolean): SxProps<Theme> => ({
  bgcolor: active ? 'var(--accent)' : 'transparent',
  color: active ? 'var(--on-accent)' : 'text.secondary',
  '&:hover': {
    bgcolor: active ? 'var(--accent)' : 'action.hover',
  },
});

const BottomBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <Paper
      square
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <BottomNavigation
        showLabels
        value={location.pathname}
        sx={{
          bgcolor: 'background.paper',
          '& .MuiBottomNavigationAction-root': {
            minWidth: 0,
            color: 'text.secondary',
          },
          '& .Mui-selected': {
            color: 'var(--accent)',
          },
        }}
      >
        <BottomNavigationAction
          label="Главная"
          value="/"
          icon={<Home />}
          onClick={() => navigate('/')}
        />
        <BottomNavigationAction
          label="Отзыв"
          value="/feedback"
          icon={<Feedback />}
          onClick={() => navigate(user ? '/feedback' : '/login')}
        />
        <BottomNavigationAction
          label="Наверх"
          value="top"
          icon={<KeyboardArrowUp />}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
        <BottomNavigationAction
          label="О себе"
          value="/profile"
          icon={<Person />}
          onClick={() => navigate('/profile')}
        />
      </BottomNavigation>
    </Paper>
  );
};

const Header: React.FC<HeaderProps> = ({ darkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const pages = [
    { label: 'Главная', path: '/', icon: <Home /> },
    { label: 'О себе', path: '/profile', icon: <Person /> },
    { label: 'Отзывы', path: '/feedback', icon: <Feedback /> },
    { label: 'Посты', path: '/posts', icon: <Article /> },
    ...(user?.role === 'admin'
      ? [{ label: 'Админ', path: '/admin', icon: <AdminPanelSettings /> }]
      : []),
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <>
      <AppBar position="fixed">
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <IconButton
              color="inherit"
              edge="start"
              aria-label="Открыть меню"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{ color: 'var(--accent)', fontWeight: 800, cursor: 'pointer' }}
              onClick={() => navigate('/')}
            >
              Lab 9
            </Typography>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, ml: 2 }}>
              {pages.map((page) => (
                <Button
                  key={page.path}
                  color="inherit"
                  startIcon={page.icon}
                  onClick={() => navigate(page.path)}
                  sx={navSx(location.pathname === page.path)}
                >
                  {page.label}
                </Button>
              ))}
            </Box>

            <Box sx={{ flexGrow: 1 }} />
            <Tooltip title={darkMode ? 'Светлая тема' : 'Тёмная тема'}>
              <IconButton color="inherit" onClick={toggleDarkMode} aria-label="Переключить тему">
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Tooltip>

            {user ? (
              <>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 160, ml: 1 }}
                >
                  {user.name || user.username || user.email}
                </Typography>
                <Tooltip title="Выйти">
                  <IconButton color="inherit" onClick={handleLogout} aria-label="Выйти">
                    <Logout />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Button
                color="inherit"
                startIcon={<Login />}
                onClick={() => navigate('/login')}
                sx={navSx(location.pathname === '/login')}
              >
                Войти
              </Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <DrawerMenu open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <BottomBar />
    </>
  );
};

interface LoginFormProps {
  onSuccess: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.email.trim()) {
      errors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }

    if (!formData.password.trim()) {
      errors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    dispatch(clearAuthError());

    try {
      const result = await dispatch(loginUser(formData)).unwrap();
      if (result.success) {
        onSuccess();
      }
    } catch (error) {

    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>Вход в систему</h2>
        <p>Войдите в свою учетную запись</p>
      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className={formErrors.email ? 'error' : ''}
            placeholder="Введите email"
            disabled={isLoading}
          />
          {formErrors.email && (
            <span className="field-error">{formErrors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="password">Пароль</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            className={formErrors.password ? 'error' : ''}
            placeholder="Введите пароль"
            disabled={isLoading}
          />
          {formErrors.password && (
            <span className="field-error">{formErrors.password}</span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? 'Вход...' : 'Войти'}
          </button>
        </div>
      </form>

      <div className="test-credentials">
        <h4>Тестовые данные:</h4>
        <p><strong>Email:</strong> admin@example.com</p>
        <p><strong>Пароль:</strong> admin123</p>
      </div>
    </div>
  );
};

interface RegisterFormProps {
  onSuccess: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = 'Имя обязательно';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Имя должно содержать минимум 2 символа';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }

    if (!formData.password.trim()) {
      errors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов';
    }

    if (!formData.confirmPassword.trim()) {
      errors.confirmPassword = 'Подтвердите пароль';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Пароли не совпадают';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    dispatch(clearAuthError());

    try {
      const result = await dispatch(registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password
      })).unwrap();

      if (result.success) {
        onSuccess();
      }
    } catch (error) {

    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>Регистрация</h2>
        <p>Создайте новую учетную запись</p>
      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Имя</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className={formErrors.name ? 'error' : ''}
            placeholder="Введите ваше имя"
            disabled={isLoading}
          />
          {formErrors.name && (
            <span className="field-error">{formErrors.name}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className={formErrors.email ? 'error' : ''}
            placeholder="Введите email"
            disabled={isLoading}
          />
          {formErrors.email && (
            <span className="field-error">{formErrors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="password">Пароль</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            className={formErrors.password ? 'error' : ''}
            placeholder="Введите пароль (минимум 6 символов)"
            disabled={isLoading}
          />
          {formErrors.password && (
            <span className="field-error">{formErrors.password}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Подтвердите пароль</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className={formErrors.confirmPassword ? 'error' : ''}
            placeholder="Повторите пароль"
            disabled={isLoading}
          />
          {formErrors.confirmPassword && (
            <span className="field-error">{formErrors.confirmPassword}</span>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </div>
      </form>

      <div className="test-credentials">
        <h4>Тестовые данные:</h4>
        <p><strong>Имя:</strong> Тест Пользователь</p>
        <p><strong>Email:</strong> test@example.com</p>
        <p><strong>Пароль:</strong> admin123</p>
      </div>
    </div>
  );
};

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
    dispatch(clearFeedbackError());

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

interface FeedbackItemProps {
  feedback: {
    id: number;
    message: string;
    createdAt: string;
    user: User;
  };
  currentUser: User | null;
  onDelete: (id: number) => void;
}

const FeedbackItem: React.FC<FeedbackItemProps> = ({ feedback, currentUser, onDelete }) => {

  if (!feedback || !feedback.id || !feedback.user) {
    return (
      <div className="feedback-item">
        <div className="error">Ошибка загрузки отзыва</div>
      </div>
    );
  }

  const isOwner = currentUser?.id === feedback.user.id;

  return (
    <div className="feedback-item">
      <div className="feedback-header">
        <div className="feedback-user">
          <strong>{feedback.user.name || 'Неизвестный пользователь'}</strong>
          <span className="feedback-date">
            {new Date(feedback.createdAt).toLocaleDateString('ru-RU', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
        {isOwner && (
          <button
            className="delete-btn"
            onClick={() => onDelete(feedback.id)}
            title="Удалить отзыв"
          >
            ×
          </button>
        )}
      </div>
      <div className="feedback-message">
        {feedback.message}
      </div>
    </div>
  );
};

const FeedbackList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { feedback, loading, error, isLoading } = useSelector((state: RootState) => state.feedback);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchFeedback());
  }, [dispatch]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      await dispatch(deleteFeedback(id));
    }
  };

  if (loading || isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Загрузка отзывов...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <p>Ошибка загрузки отзывов: {error}</p>
        <button onClick={() => dispatch(fetchFeedback())}>
          Попробовать снова
        </button>
      </div>
    );
  }

  if (!feedback || !Array.isArray(feedback)) {
    return (
      <div className="feedback-list">
        <h2>Отзывы пользователей</h2>
        <div className="no-feedback">
          <p>Нет данных для отображения отзывов</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      <h2>Отзывы пользователей</h2>

      {feedback.length === 0 ? (
        <div className="no-feedback">
          <p>Пока нет отзывов. Будьте первым, кто оставит отзыв!</p>
        </div>
      ) : (
        <div className="feedback-container">
          {feedback.map((item) => (
            <FeedbackItem
              key={item?.id || Math.random()}
              feedback={item}
              currentUser={user}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface FeedbackTableProps {
  onFeedbackUpdate?: () => void;
}

const AdminFeedbackList: React.FC<FeedbackTableProps> = ({ onFeedbackUpdate }) => {
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const [feedback, setFeedback] = useState<AdminFeedback[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalFeedback, setTotalFeedback] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [readFilter, setReadFilter] = useState('');
  const [resolvedFilter, setResolvedFilter] = useState('');

  const [sortBy] = useState<keyof AdminFeedback>('createdAt');

  const [sortDirection] = useState<'asc' | 'desc'>('desc');

  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<AdminFeedback | null>(null);
  const [replyText, setReplyText] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const loadFeedback = useCallback(async () => {
    if (currentUser?.role !== 'admin') return;

    setLoading(true);
    setError(null);
    try {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
        sortBy,
        sortDirection,
        isRead: readFilter || undefined,
        isResolved: resolvedFilter || undefined,
      };

      const response = await feedbackService.getAllFeedback(params);
      setFeedback(response.data || []);
      setTotalFeedback(response.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка загрузки обратной связи');
    } finally {
      setLoading(false);
    }
  }, [currentUser?.role, page, rowsPerPage, sortBy, sortDirection, readFilter, resolvedFilter]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setReadFilter('');
    setResolvedFilter('');
    setPage(0);
  };

  const handleReply = (feedbackItem: AdminFeedback) => {
    setSelectedFeedback(feedbackItem);
    setReplyText(feedbackItem.response || '');
    setReplyDialogOpen(true);
  };

  const handleMarkAsRead = async (feedbackId: number, isRead: boolean) => {
    try {
      await feedbackService.markAsRead(feedbackId, isRead);
      loadFeedback();
      if (onFeedbackUpdate) onFeedbackUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка изменения статуса');
    }
  };

  const handleDelete = (feedbackItem: AdminFeedback) => {
    setSelectedFeedback(feedbackItem);
    setDeleteDialogOpen(true);
  };

  const confirmReply = async () => {
    if (!selectedFeedback || !replyText.trim()) return;

    try {
      await feedbackService.respondToFeedback(selectedFeedback.id, replyText.trim());
      setReplyDialogOpen(false);
      setSelectedFeedback(null);
      setReplyText('');
      loadFeedback();
      if (onFeedbackUpdate) onFeedbackUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка отправки ответа');
    }
  };

  const confirmDelete = async () => {
    if (!selectedFeedback) return;

    try {
      await feedbackService.deleteFeedback(selectedFeedback.id);
      setDeleteDialogOpen(false);
      setSelectedFeedback(null);
      loadFeedback();
      if (onFeedbackUpdate) onFeedbackUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка удаления');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU');
  };

  const getStatusChips = (feedbackItem: AdminFeedback) => (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Chip
        label={feedbackItem.isRead ? 'Прочитано' : 'Непрочитано'}
        color={feedbackItem.isRead ? 'success' : 'default'}
        variant="outlined"
        size="small"
      />
      <Chip
        label={feedbackItem.isResolved ? 'Решено' : 'В работе'}
        color={feedbackItem.isResolved ? 'primary' : 'warning'}
        variant="outlined"
        size="small"
      />
    </Box>
  );

  if (currentUser?.role !== 'admin') {
    return (
      <Alert severity="info">
        У вас нет прав для просмотра админ панели обратной связи.
      </Alert>
    );
  }

  return (
    <Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Фильтры
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <TextField
            size="small"
            placeholder="Поиск по сообщению или пользователю"
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ minWidth: 300 }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Прочитано</InputLabel>
            <Select
              value={readFilter}
              label="Прочитано"
              onChange={(e) => setReadFilter(e.target.value)}
            >
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="true">Прочитано</MenuItem>
              <MenuItem value="false">Непрочитано</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Статус</InputLabel>
            <Select
              value={resolvedFilter}
              label="Статус"
              onChange={(e) => setResolvedFilter(e.target.value)}
            >
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="true">Решено</MenuItem>
              <MenuItem value="false">В работе</MenuItem>
            </Select>
          </FormControl>

          {(searchTerm || readFilter || resolvedFilter) && (
            <Button
              size="small"
              startIcon={<ClearIcon />}
              onClick={clearFilters}
            >
              Очистить
            </Button>
          )}
        </Box>
      </Paper>

      <Paper>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ m: 2 }}>
            {error}
          </Alert>
        ) : feedback.length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h6" color="text.secondary">
              Обратная связь не найдена
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchTerm || readFilter || resolvedFilter
                ? 'Попробуйте изменить параметры поиска'
                : 'Пока никто не оставил обратную связь'}
            </Typography>
          </Box>
        ) : (
          <>
            <List>
              {feedback.map((feedbackItem, index) => (
                <React.Fragment key={feedbackItem.id}>
                  <ListItem alignItems="flex-start">
                    <ListItemAvatar>
                      <Badge
                        color="error"
                        variant="dot"
                        invisible={feedbackItem.isRead}
                      >
                        <Avatar>
                          <PersonIcon />
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Typography variant="subtitle1" fontWeight={500}>
                            {feedbackItem.user.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(feedbackItem.createdAt)}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            {feedbackItem.message}
                          </Typography>
                          {getStatusChips(feedbackItem)}

                          {feedbackItem.response && (
                            <Card sx={{ mt: 2, bgcolor: 'grey.50' }}>
                              <CardContent>
                                <Typography variant="subtitle2" color="primary" gutterBottom>
                                  Ответ администратора:
                                </Typography>
                                <Typography variant="body2">
                                  {feedbackItem.response}
                                </Typography>
                                {feedbackItem.respondedAt && (
                                  <Typography variant="caption" color="text.secondary">
                                    {formatDate(feedbackItem.respondedAt)}
                                  </Typography>
                                )}
                              </CardContent>
                            </Card>
                          )}
                        </Box>
                      }
                    />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, ml: 2 }}>
                      <Tooltip title={feedbackItem.isRead ? 'Отметить как непрочитанное' : 'Отметить как прочитанное'}>
                        <IconButton
                          size="small"
                          onClick={() => handleMarkAsRead(feedbackItem.id, !feedbackItem.isRead)}
                          color={feedbackItem.isRead ? 'primary' : 'default'}
                        >
                          {feedbackItem.isRead ? <ReadIcon /> : <UnreadIcon />}
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Ответить">
                        <IconButton
                          size="small"
                          onClick={() => handleReply(feedbackItem)}
                          color="primary"
                        >
                          <ReplyIcon />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Удалить">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(feedbackItem)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </ListItem>
                  {index < feedback.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={totalFeedback}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Строк на странице:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} из ${count !== -1 ? count : `более чем ${to}`}`
              }
            />
          </>
        )}
      </Paper>

      <Dialog open={replyDialogOpen} onClose={() => setReplyDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Ответ на обращение</DialogTitle>
        <DialogContent>
          {selectedFeedback && (
            <Box sx={{ pt: 2 }}>
              <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Обращение от {selectedFeedback.user.name}:
                </Typography>
                <Typography variant="body2">
                  {selectedFeedback.message}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(selectedFeedback.createdAt)}
                </Typography>
              </Paper>

              <TextField
                fullWidth
                multiline
                rows={4}
                label="Ваш ответ"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Введите ответ пользователю..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReplyDialogOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            onClick={confirmReply}
            disabled={!replyText.trim()}
          >
            Отправить ответ
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          <Typography>
            Вы уверены, что хотите удалить это обращение?
            Это действие нельзя отменить.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Отмена</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

const PAGE_SIZE = 20;

interface Column<T> {
  id: keyof T;
  label: string;
  sortable: boolean;
  draggable: boolean;
  width?: number;
  minWidth?: number;
  render?: (value: any, row: T) => React.ReactNode;
}

const getUserColumns = (): Column<User>[] => [
  {
    id: 'name',
    label: 'Имя',
    sortable: true,
    draggable: true,
    minWidth: 150,
    render: (value: string, user: User) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {user.role === 'admin' ? <AdminIcon color="error" fontSize="small" /> : <PersonIcon color="action" fontSize="small" />}
        <Typography variant="body2" fontWeight={500}>
          {value}
        </Typography>
      </Box>
    ),
  },
  {
    id: 'email',
    label: 'Email',
    sortable: true,
    draggable: true,
    minWidth: 200,
  },
  {
    id: 'role',
    label: 'Роль',
    sortable: true,
    draggable: true,
    width: 100,
    render: (value: string) => (
      <Chip
        label={value === 'admin' ? 'Админ' : 'Пользователь'}
        color={value === 'admin' ? 'error' : 'primary'}
        variant="outlined"
        size="small"
      />
    ),
  },
  {
    id: 'isActive',
    label: 'Статус',
    sortable: true,
    draggable: true,
    width: 120,
    render: (value: boolean) => (
      <Chip
        label={value ? 'Активен' : 'Заблокирован'}
        color={value ? 'success' : 'error'}
        variant="outlined"
        size="small"
      />
    ),
  },
  {
    id: 'lastLogin',
    label: 'Последний вход',
    sortable: true,
    draggable: true,
    width: 150,
    render: (value: string) => {
      if (!value) return '-';
      const date = new Date(value);
      return (
        <Typography variant="caption" color="text.secondary">
          {date.toLocaleDateString('ru-RU')}
        </Typography>
      );
    },
  },
  {
    id: 'createdAt',
    label: 'Дата регистрации',
    sortable: true,
    draggable: true,
    width: 150,
    render: (value: string) => {
      const date = new Date(value);
      return (
        <Typography variant="caption" color="text.secondary">
          {date.toLocaleDateString('ru-RU')}
        </Typography>
      );
    },
  },
];

interface UsersTableProps {
  onUserUpdate?: () => void;
}

const UsersTable: React.FC<UsersTableProps> = ({ onUserUpdate }) => {
  const theme = useTheme();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [sortRules, setSortRules] = useState<{ id: string; desc: boolean }[]>([
    { id: 'createdAt', desc: true },
  ]);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);

  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);
  const dragColumnRef = useRef<string | null>(null);

  // Загрузка страницы данных (page=1 заменяет список, page>1 дописывает в конец)
  useEffect(() => {
    if (currentUser?.role !== 'admin') return;

    const requestId = ++requestIdRef.current;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    usersService
      .getUsers({
        page,
        limit: PAGE_SIZE,
        sortBy: sortRules[0]?.id || 'createdAt',
        sortDirection: sortRules[0]?.desc === false ? 'asc' : 'desc',
        search: searchTerm || undefined,
        role: roleFilter || undefined,
        isActive: statusFilter || undefined,
      })
      .then((response) => {
        if (requestId !== requestIdRef.current) return;
        const received = response.data || [];
        setUsers((prev) => (page === 1 ? received : [...prev, ...received]));
        setTotalUsers(response.total || 0);
      })
      .catch((err: any) => {
        if (requestId !== requestIdRef.current) return;
        setError(err.response?.data?.message || 'Ошибка загрузки пользователей');
      })
      .finally(() => {
        if (requestId !== requestIdRef.current) return;
        loadingRef.current = false;
        setLoading(false);
      });
  }, [currentUser?.role, page, sortRules, searchTerm, roleFilter, statusFilter, reloadKey]);

  const reload = () => {
    setPage(1);
    setReloadKey((k) => k + 1);
  };

  // Колонки react-table
  const columns = useMemo(
    () =>
      getUserColumns().map((c) => ({
        id: String(c.id),
        accessor: c.id as string,
        Header: c.label,
        width: c.width,
        minWidth: c.minWidth,
        Cell: ({ value, row }: any) =>
          c.render ? c.render(value, row.original) : value ?? '',
      })),
    []
  );

  const tableInstance: any = useTable(
    {
      columns: columns as any,
      data: users,
      manualSortBy: true,
      disableMultiSort: true,
      disableSortRemove: true,
      autoResetSortBy: false,
      initialState: { sortBy: sortRules } as any,
    } as any,
    useSortBy,
    useColumnOrder
  );

  const {
    getTableProps,
    headerGroups,
    rows,
    prepareRow,
    allColumns,
    setColumnOrder,
    state: tableState,
  } = tableInstance;

  // Серверная сортировка: при смене сортировки в react-table перезагружаем данные
  useEffect(() => {
    const next = tableState.sortBy as { id: string; desc: boolean }[];
    if (next.length && (next[0].id !== sortRules[0]?.id || next[0].desc !== sortRules[0]?.desc)) {
      setSortRules(next);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableState.sortBy]);

  // Перетаскивание колонок
  const handleDrop = (targetId: string) => {
    const sourceId = dragColumnRef.current;
    dragColumnRef.current = null;
    if (!sourceId || sourceId === targetId) return;
    const order: string[] = allColumns.map((c: any) => c.id);
    const from = order.indexOf(sourceId);
    const to = order.indexOf(targetId);
    if (from === -1 || to === -1) return;
    order.splice(from, 1);
    order.splice(to, 0, sourceId);
    setColumnOrder(order);
  };

  // Динамическая подгрузка при прокрутке
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (nearBottom && !loadingRef.current && users.length < totalUsers) {
      setPage((p) => p + 1);
    }
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(1);
  };

  const handleRoleFilterChange = (event: any) => {
    setRoleFilter(event.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (event: any) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };

  const handleBlockUser = (user: User) => {
    setSelectedUser(user);
    setBlockDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedUser) return;

    try {
      await usersService.deleteUser(selectedUser.id);
      setDeleteDialogOpen(false);
      setSelectedUser(null);
      reload();
      if (onUserUpdate) onUserUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка удаления пользователя');
    }
  };

  const confirmBlock = async () => {
    if (!selectedUser) return;

    try {
      if (selectedUser.isActive) {
        await usersService.blockUser(selectedUser.id);
      } else {
        await usersService.unblockUser(selectedUser.id);
      }
      setBlockDialogOpen(false);
      setSelectedUser(null);
      reload();
      if (onUserUpdate) onUserUpdate();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка изменения статуса пользователя');
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <Alert severity="info">
        У вас нет прав для просмотра списка пользователей.
      </Alert>
    );
  }

  // Стили закреплённой (первой) колонки
  const stickyStyle = (isFirst: boolean, isHeader: boolean): React.CSSProperties =>
    isFirst
      ? {
          position: 'sticky',
          left: 0,
          zIndex: isHeader ? 4 : 2,
          backgroundColor: theme.palette.background.paper,
        }
      : {};

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Управление пользователями
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <TextField
            size="small"
            placeholder="Поиск по имени или email"
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ minWidth: 250 }}
          />

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Роль</InputLabel>
            <Select value={roleFilter} label="Роль" onChange={handleRoleFilterChange}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="admin">Администратор</MenuItem>
              <MenuItem value="user">Пользователь</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Статус</InputLabel>
            <Select value={statusFilter} label="Статус" onChange={handleStatusFilterChange}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="true">Активные</MenuItem>
              <MenuItem value="false">Заблокированные</MenuItem>
            </Select>
          </FormControl>

          {(searchTerm || roleFilter || statusFilter) && (
            <Button size="small" startIcon={<ClearIcon />} onClick={clearFilters}>
              Очистить
            </Button>
          )}
        </Box>
      </Paper>

      <Paper>
        {error && (
          <Alert severity="error" sx={{ m: 2 }}>
            {error}
          </Alert>
        )}

        <TableContainer sx={{ maxHeight: 520, overflow: 'auto' }} onScroll={handleScroll}>
          <Table stickyHeader size="small" {...getTableProps()} sx={{ minWidth: 900 }}>
            <TableHead>
              {headerGroups.map((headerGroup: any) => (
                <TableRow {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map((column: any, index: number) => {
                    const sorted = column.isSorted;
                    return (
                      <TableCell
                        {...column.getHeaderProps(column.getSortByToggleProps())}
                        draggable
                        onDragStart={() => {
                          dragColumnRef.current = column.id;
                        }}
                        onDragOver={(e: React.DragEvent) => e.preventDefault()}
                        onDrop={() => handleDrop(column.id)}
                        sortDirection={sorted ? (column.isSortedDesc ? 'desc' : 'asc') : false}
                        style={{
                          minWidth: column.minWidth || column.width,
                          cursor: 'grab',
                          whiteSpace: 'nowrap',
                          ...stickyStyle(index === 0, true),
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <DragIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                          <TableSortLabel
                            active={!!sorted}
                            direction={column.isSortedDesc ? 'desc' : 'asc'}
                          >
                            {column.render('Header')}
                          </TableSortLabel>
                        </Box>
                      </TableCell>
                    );
                  })}
                  <TableCell align="right">Действия</TableCell>
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {rows.map((row: any) => {
                prepareRow(row);
                const user: User = row.original;
                return (
                  <TableRow {...row.getRowProps()} hover>
                    {row.cells.map((cell: any, index: number) => (
                      <TableCell
                        {...cell.getCellProps()}
                        style={{
                          minWidth: cell.column.minWidth || cell.column.width,
                          ...stickyStyle(index === 0, false),
                        }}
                      >
                        {cell.render('Cell')}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <IconButton
                        size="small"
                        onClick={() => handleEditUser(user)}
                        disabled={user.id === currentUser?.id}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleBlockUser(user)}
                        disabled={user.id === currentUser?.id}
                      >
                        <BlockIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteUser(user)}
                        disabled={user.id === currentUser?.id}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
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
          Загружено {users.length} из {totalUsers}. Перетаскивайте заголовки для смены порядка колонок.
        </Typography>
      </Paper>

      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Редактировать пользователя</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" gutterBottom>
                <strong>Имя:</strong> {selectedUser.name}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Email:</strong> {selectedUser.email}
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedUser.role === 'admin'}
                    onChange={(e) => {
                      setSelectedUser({
                        ...selectedUser,
                        role: e.target.checked ? 'admin' : 'user',
                      });
                    }}
                  />
                }
                label="Администратор"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedUser.isActive}
                    onChange={(e) => {
                      setSelectedUser({
                        ...selectedUser,
                        isActive: e.target.checked,
                      });
                    }}
                  />
                }
                label="Активный"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (!selectedUser) return;
              try {
                await usersService.updateUser(selectedUser.id, {
                  role: selectedUser.role,
                  isActive: selectedUser.isActive,
                });
                setEditDialogOpen(false);
                reload();
                if (onUserUpdate) onUserUpdate();
              } catch (err: any) {
                setError(err.response?.data?.message || 'Ошибка обновления пользователя');
              }
            }}
          >
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          <Typography>
            Вы уверены, что хотите удалить пользователя "{selectedUser?.name}"?
            Это действие нельзя отменить.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Отмена</Button>
          <Button color="error" variant="contained" onClick={confirmDelete}>
            Удалить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={blockDialogOpen} onClose={() => setBlockDialogOpen(false)}>
        <DialogTitle>Подтверждение действия</DialogTitle>
        <DialogContent>
          <Typography>
            {selectedUser?.isActive
              ? `Вы уверены, что хотите заблокировать пользователя "${selectedUser?.name}"?`
              : `Вы уверены, что хотите разблокировать пользователя "${selectedUser?.name}"?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBlockDialogOpen(false)}>Отмена</Button>
          <Button
            color={selectedUser?.isActive ? 'error' : 'primary'}
            variant="contained"
            onClick={confirmBlock}
          >
            {selectedUser?.isActive ? 'Заблокировать' : 'Разблокировать'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export { DrawerMenu, Header, LoginForm, RegisterForm, FeedbackFormComponent as FeedbackForm, FeedbackList, AdminFeedbackList, UsersTable };
