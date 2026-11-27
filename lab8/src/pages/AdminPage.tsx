import React, { useState } from 'react';
import { Alert, Tab, Tabs } from '@mui/material';
import { Feedback, People } from '@mui/icons-material';
import { useAppSelector } from '../store';
import { Page } from '../components/Layout';
import UsersTable from '../components/UsersTable';
import AdminFeedback from '../components/AdminFeedback';

const AdminPage: React.FC = () => {
  const user = useAppSelector((s) => s.auth.user);
  const [tab, setTab] = useState(0);

  if (user?.role !== 'admin') return <Alert severity="error">Доступ запрещён. Нужна роль администратора.</Alert>;

  return (
    <Page title="Администрирование" subtitle="Пользователи и обратная связь" size="lg">
      <Tabs
        value={tab}
        onChange={(_, v: number) => setTab(v)}
        variant="fullWidth"
        sx={{
          mb: 3,
          borderBottom: 1,
          borderColor: 'divider',
          '& .MuiTabs-indicator': { bgcolor: 'var(--accent)' },
          '& .Mui-selected': { color: 'var(--accent) !important' },
        }}
      >
        <Tab icon={<People />} iconPosition="start" label="Пользователи" />
        <Tab icon={<Feedback />} iconPosition="start" label="Обратная связь" />
      </Tabs>
      {tab === 0 ? <UsersTable /> : <AdminFeedback />}
    </Page>
  );
};

export default AdminPage;
