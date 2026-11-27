import React from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { AdminPanelSettings, Feedback, People } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import { Page, Section } from '../components/Layout';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);

  return (
    <Page title="Лабораторная работа 8" size="sm">
      <Section title={user ? `Рады вас видеть, ${user.name}!` : 'Начните работу с системой'}>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {user
            ? 'Используйте меню слева и нижнюю панель для быстрых действий.'
            : 'Для доступа к функциям системы необходимо войти в аккаунт или зарегистрироваться.'}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          {user ? (
            <>
              <Button variant="contained" startIcon={<Feedback />} onClick={() => navigate('/feedback')}>
                Оставить отзыв
              </Button>
              <Button variant="outlined" startIcon={<People />} onClick={() => navigate('/profile')}>
                Мой профиль
              </Button>
              {user.role === 'admin' && (
                <Button variant="outlined" startIcon={<AdminPanelSettings />} onClick={() => navigate('/admin')}>
                  Администрирование
                </Button>
              )}
            </>
          ) : (
            <>
              <Button variant="contained" onClick={() => navigate('/login')}>
                Войти
              </Button>
              <Button variant="outlined" onClick={() => navigate('/register')}>
                Зарегистрироваться
              </Button>
            </>
          )}
        </Stack>
      </Section>
    </Page>
  );
};

export default HomePage;
