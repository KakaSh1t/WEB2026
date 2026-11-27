import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Container, ContainerProps, Stack, Typography, Alert, Box, CircularProgress, Grid, TextField, Avatar, Chip, Divider, useTheme, Paper, Tabs, Tab, useMediaQuery, Fade, List, ListItem, ListItemText } from '@mui/material';
import { Refresh as RefreshIcon, ArrowBack, ArrowForward, Person, Email, Phone, CalendarToday, Edit, Save, Cancel, AdminPanelSettings as AdminPanelIcon, Feedback as FeedbackIcon, People as PeopleIcon, Dashboard as DashboardIcon } from '@mui/icons-material';

import { RootState, AppDispatch, updateProfile, useGetPostsQuery } from './store';
import { User, labs } from './types';
import CustomButton from './CustomButton';
import { FeedbackForm, FeedbackList, UsersTable, AdminFeedbackList } from './components';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <Container maxWidth="sm">
      <Typography variant="h4" component="h1" align="center" fontWeight="bold">
        Лабораторная работа 9
      </Typography>
      <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
        RTK Query и тестирование компонентов
      </Typography>

      <Card>
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Загрузка постов, обработка состояний запроса и тестирование кнопки.
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="center"
            useFlexGap
            flexWrap="wrap"
          >
            <Button variant="contained" onClick={() => navigate('/posts')}>
              Список постов
            </Button>
            {user ? (
              <>
                <Button variant="outlined" onClick={() => navigate('/feedback')}>
                  Оставить отзыв
                </Button>
                <Button variant="outlined" onClick={() => navigate('/profile')}>
                  Мой профиль
                </Button>
                {user.role === 'admin' && (
                  <Button variant="outlined" onClick={() => navigate('/admin')}>
                    Админ-панель
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button variant="outlined" onClick={() => navigate('/login')}>
                  Войти
                </Button>
                <Button variant="outlined" onClick={() => navigate('/register')}>
                  Регистрация
                </Button>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
};

const PostsPage: React.FC = () => {
  const { data: posts = [], isError, isLoading, isFetching, refetch } = useGetPostsQuery();

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress aria-label="Загрузка постов" />
        <Typography sx={{ mt: 2 }}>Загрузка постов...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" align="center" fontWeight="bold">
        Список постов
      </Typography>
      <Typography align="center" color="text.secondary" sx={{ mb: 3 }}>
        Данные загружаются через RTK Query с JSONPlaceholder.
      </Typography>
      <Box display="flex" justifyContent="center" sx={{ mb: 3 }}>
        <CustomButton
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          Обновить
        </CustomButton>
      </Box>

      {isFetching && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Обновление данных...
        </Alert>
      )}

      {isError ? (
        <Alert
          severity="error"
          action={
            <CustomButton variant="text" onClick={() => void refetch()}>
              Повторить
            </CustomButton>
          }
        >
          Ошибка загрузки постов.
        </Alert>
      ) : posts.length === 0 ? (
        <Alert severity="info">Посты не найдены.</Alert>
      ) : (
        <Grid container spacing={3}>
          {posts.map((post) => (
            <Grid item xs={12} md={6} key={post.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {post.title}
                  </Typography>
                  <Typography color="text.secondary">{post.body}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                    Пользователь ID: {post.userId}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

const ProfilePage: React.FC = () => {
  const theme = useTheme();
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
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="warning">
          Необходимо войти в систему для просмотра профиля
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Card>
        <CardContent sx={{ p: 4 }}>

          <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
            <Typography variant="h4" fontWeight="bold">
              Мой профиль
            </Typography>
            {!isEditing && (
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => setIsEditing(true)}
              >
                Редактировать
              </Button>
            )}
          </Box>

          {saveMessage && (
            <Alert
              severity={saveMessage.includes('Ошибка') ? 'error' : 'success'}
              sx={{ mb: 3 }}
              onClose={() => setSaveMessage('')}
            >
              {saveMessage}
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              Ошибка: {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>

              <Grid item xs={12} md={4}>
                <Box textAlign="center">
                  <Avatar
                    sx={{
                      width: 120,
                      height: 120,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: theme.palette.primary.main,
                      fontSize: '3rem'
                    }}
                  >
                    <Person sx={{ fontSize: '3rem' }} />
                  </Avatar>

                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {user.name}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {user.email}
                  </Typography>

                  <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
                    <Chip label="Активный" color="success" size="small" />
                    <Chip label="Пользователь" color="primary" size="small" />
                  </Stack>
                </Box>
              </Grid>

              <Grid item xs={12} md={8}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Имя"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      InputProps={{
                        startAdornment: <Person sx={{ mr: 1, color: 'action.active' }} />
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      InputProps={{
                        startAdornment: <Email sx={{ mr: 1, color: 'action.active' }} />
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Телефон"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="+7 (999) 123-45-67"
                      InputProps={{
                        startAdornment: <Phone sx={{ mr: 1, color: 'action.active' }} />
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Дополнительная информация
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    ID пользователя
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: '#1976d2'
                      }}
                    />
                    <Typography variant="body2" fontFamily="monospace">
                      {user.id}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Дата регистрации
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <CalendarToday sx={{ fontSize: 16 }} />
                    <Typography variant="body2">
                      {new Date(user.createdAt).toLocaleDateString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              {isEditing && (
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      startIcon={<Cancel />}
                      onClick={handleCancel}
                      disabled={isLoading}
                    >
                      Отмена
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<Save />}
                      disabled={isLoading}
                    >
                      {isLoading ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                  </Stack>
                </Grid>
              )}
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};

const FeedbackPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  if (!currentUser) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">
          Для просмотра обратной связи необходимо авторизоваться.
        </Alert>
      </Container>
    );
  }

  if (currentUser.role === 'admin') {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box textAlign="center" mb={4}>
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            fontWeight="bold"
            sx={{
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2
            }}
          >
            Обратная связь
          </Typography>
        </Box>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <AdminPanelIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Административная панель
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Как администратор, вы можете управлять всей обратной связью через специальную панель администратора.
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<AdminPanelIcon />}
                onClick={() => navigate('/admin')}
                sx={{ mt: 2 }}
              >
                Перейти в панель администратора
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FeedbackIcon />
              Ваша обратная связь
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Здесь вы можете видеть свою личную обратную связь и создавать новые обращения.
            </Typography>
            <FeedbackList />
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>

      <Box textAlign="center" mb={4}>
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          fontWeight="bold"
          sx={{
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 2
          }}
        >
          Обратная связь
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Оставьте свое обращение и посмотрите ответы администратора
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>

        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Оставить обращение
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Опишите вашу проблему, предложение или задайте вопрос.
              Администратор ответит в ближайшее время.
            </Typography>
            <FeedbackForm />
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Ваши обращения
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Здесь отображаются ваши обращения и ответы администратора.
            </Typography>
            <FeedbackList />
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
    >
      {value === index && (
        <Fade in={true} timeout={300}>
          <Box sx={{ p: 3 }}>
            {children}
          </Box>
        </Fade>
      )}
    </div>
  );
};

const AdminPanel: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const [tabValue, setTabValue] = useState(0);

  if (currentUser?.role !== 'admin') {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Доступ запрещен
          </Typography>
          <Typography variant="body1">
            У вас нет прав для доступа к панели администратора.
            Требуется роль администратора.
          </Typography>
        </Paper>
      </Container>
    );
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <DashboardIcon color="primary" fontSize="large" />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Панель администратора
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Управление пользователями и обратной связью
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="admin panel tabs"
            variant={isMobile ? 'fullWidth' : 'standard'}
            centered={!isMobile}
          >
            <Tab
              icon={<PeopleIcon />}
              label="Пользователи"
              iconPosition={isMobile ? 'top' : 'start'}
              sx={{ minHeight: isMobile ? 64 : 48 }}
            />
            <Tab
              icon={<FeedbackIcon />}
              label="Обратная связь"
              iconPosition={isMobile ? 'top' : 'start'}
              sx={{ minHeight: isMobile ? 64 : 48 }}
            />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Управление пользователями
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Здесь вы можете просматривать, редактировать, блокировать и удалять пользователей системы.
            </Typography>
            <UsersTable />
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Управление обратной связью
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Просматривайте обращения пользователей, отвечайте на них и отмечайте как решенные.
            </Typography>
            <AdminFeedbackList />
          </Box>
        </TabPanel>
      </Paper>
    </Container>
  );
};

const Page: React.FC<{
  title: string;
  subtitle?: string;
  size?: ContainerProps['maxWidth'];
  children: React.ReactNode;
}> = ({ title, subtitle, size = 'md', children }) => (
  <Container maxWidth={size}>
    <Typography variant="h4" component="h1" align="center" fontWeight="bold" sx={{ mb: subtitle ? 1 : 4 }}>
      {title}
    </Typography>
    {subtitle && (
      <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
        {subtitle}
      </Typography>
    )}
    {children}
  </Container>
);

const Section: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
      {title && (
        <Typography variant="h6" component="h3" sx={{ pb: 1.5, mb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          {title}
        </Typography>
      )}
      {children}
    </CardContent>
  </Card>
);

const LabPage: React.FC<{ lab: number }> = ({ lab }) => {
  const navigate = useNavigate();
  const index = labs.findIndex((item) => item.id === lab);
  if (index < 0) return <Navigate to="/" replace />;

  const currentLab = labs[index];
  const prev = labs[index - 1];
  const next = labs[index + 1];

  return (
    <Page title={`Лабораторная работа ${currentLab.id}`} subtitle={currentLab.subtitle}>
      <Stack spacing={3}>
        <Section title="Цель работы">
          <Typography>{currentLab.goal}</Typography>
        </Section>

        <Section title="Задачи">
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
            {currentLab.tasks.map((task) => (
              <Box key={task.title} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Typography fontWeight="bold" sx={{ color: 'var(--accent)' }} gutterBottom>
                  {task.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {task.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>

        {currentLab.extra && (
          <Section title={currentLab.extra.title}>
            <List dense disablePadding>
              {currentLab.extra.items.map((item) => (
                <ListItem key={item} disableGutters>
                  <ListItemText primary={item} primaryTypographyProps={{ fontFamily: 'monospace', fontSize: 14 }} />
                </ListItem>
              ))}
            </List>
          </Section>
        )}

        <Section title="Результаты">
          <Typography>{currentLab.result}</Typography>
        </Section>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
          {prev ? (
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={() => navigate(`/labs/lab${prev.id}`)}
              aria-label={`Предыдущая лабораторная работа ${prev.id}`}
            >
              Лаб. {prev.id}
            </Button>
          ) : (
            <span />
          )}
          {next && (
            <Button
              variant="outlined"
              endIcon={<ArrowForward />}
              onClick={() => navigate(`/labs/lab${next.id}`)}
              aria-label={`Следующая лабораторная работа ${next.id}`}
            >
              Лаб. {next.id}
            </Button>
          )}
        </Box>
      </Stack>
    </Page>
  );
};

export { HomePage, PostsPage, ProfilePage, FeedbackPage, AdminPanel, LabPage };
