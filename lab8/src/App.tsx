import React, { useEffect, useMemo, useState } from 'react';
import './styles.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { Provider } from 'react-redux';
import { checkAuthStatus, store, useAppDispatch, useAppSelector } from './store';

import Layout from './components/Layout';
import AuthForm from './components/AuthForm';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import FeedbackPage from './pages/FeedbackPage';
import LabPage from './pages/LabPage';
import AdminPage from './pages/AdminPage';

const buildTheme = (dark: boolean) =>
  createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: { main: '#1976d2' },
      secondary: { main: '#f57c00' },
      success: { main: '#388e3c' },
      divider: dark ? '#404040' : '#e0e0e0',
      background: dark ? { default: '#1a1a1a', paper: '#2d2d2d' } : { default: '#f5f5f5', paper: '#ffffff' },
      ...(dark && { text: { primary: '#e0e0e0', secondary: '#b0b0b0' } }),
    },
    typography: { fontFamily: 'Arial, sans-serif' },
    shape: { borderRadius: 8 },
    components: {
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 6 } } },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'default' },
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }),
        },
      },
    },
  });

const ProtectedRoute: React.FC<{ children: React.ReactElement; admin?: boolean }> = ({ children, admin }) => {
  const { user, token } = useAppSelector((s) => s.auth);
  if (user) return admin && user.role !== 'admin' ? <Navigate to="/" replace /> : children;
  if (token) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }
  return <Navigate to="/login" replace />;
};

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const [dark, setDark] = useState(() => localStorage.getItem('darkMode') !== 'false');
  const theme = useMemo(() => buildTheme(dark), [dark]);

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    document.body.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('darkMode', String(dark));
  }, [dark]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Layout darkMode={dark} onToggleTheme={() => setDark((d) => !d)}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/feedback" element={<ProtectedRoute><FeedbackPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
            <Route path="/login" element={<AuthForm key="login" mode="login" />} />
            <Route path="/register" element={<AuthForm key="register" mode="register" />} />
            <Route path="/labs/:id" element={<LabPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
};

const App: React.FC = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
);

export default App;
