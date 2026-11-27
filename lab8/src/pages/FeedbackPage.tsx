import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { AdminPanelSettings } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import { Page, Section } from '../components/Layout';
import { FeedbackForm, FeedbackList } from '../components/Feedback';

const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);

  if (user?.role === 'admin') {
    return (
      <Page title="Обратная связь" size="sm">
        <Section>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Обращения пользователей обрабатываются в блоке администрирования.
          </Typography>
          <Button variant="contained" startIcon={<AdminPanelSettings />} onClick={() => navigate('/admin')}>
            Открыть администрирование
          </Button>
        </Section>
      </Page>
    );
  }

  return (
    <Page title="Обратная связь" subtitle="Отправьте обращение и посмотрите ответы администратора" size="lg">
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Section title="Новое обращение">
          <FeedbackForm />
        </Section>
        <Section title="Мои обращения">
          <FeedbackList />
        </Section>
      </Box>
    </Page>
  );
};

export default FeedbackPage;
