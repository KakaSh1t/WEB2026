import React from 'react';
import { Box } from '@mui/material';
import { Page, Section } from '../components/Layout';
import { FeedbackForm, FeedbackList } from '../components/Feedback';

const FeedbackPage: React.FC = () => (
  <Page title="Отзывы" subtitle="Оставьте свой отзыв и посмотрите отзывы пользователей" size="lg">
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
      <Section title="Оставить отзыв">
        <FeedbackForm />
      </Section>
      <Section title="Отзывы пользователей">
        <FeedbackList />
      </Section>
    </Box>
  </Page>
);

export default FeedbackPage;
