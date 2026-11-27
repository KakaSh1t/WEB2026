import React from 'react';
import { Box, Button, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { labs } from '../labs';
import { Page, Section } from '../components/Layout';

const LabPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const index = labs.findIndex((l) => String(l.id) === id);
  if (index < 0) return <Navigate to="/" replace />;

  const lab = labs[index];
  const prev = labs[index - 1];
  const next = labs[index + 1];

  return (
    <Page title={`Лабораторная работа ${lab.id}`} subtitle={lab.subtitle}>
      <Stack spacing={3}>
        <Section title="Цель работы">
          <Typography>{lab.goal}</Typography>
        </Section>

        <Section title="Задачи">
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
            {lab.tasks.map((t) => (
              <Box key={t.title} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Typography fontWeight="bold" sx={{ color: 'var(--accent)' }} gutterBottom>
                  {t.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>

        {lab.extra && (
          <Section title={lab.extra.title}>
            <List dense disablePadding>
              {lab.extra.items.map((item) => (
                <ListItem key={item} disableGutters>
                  <ListItemText primary={item} primaryTypographyProps={{ fontFamily: 'monospace', fontSize: 14 }} />
                </ListItem>
              ))}
            </List>
          </Section>
        )}

        <Section title="Результаты">
          <Typography>{lab.result}</Typography>
        </Section>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
          {prev ? (
            <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(`/labs/${prev.id}`)}>
              Лаб. {prev.id}
            </Button>
          ) : (
            <span />
          )}
          {next && (
            <Button variant="outlined" endIcon={<ArrowForward />} onClick={() => navigate(`/labs/${next.id}`)}>
              Лаб. {next.id}
            </Button>
          )}
        </Box>
      </Stack>
    </Page>
  );
};

export default LabPage;
