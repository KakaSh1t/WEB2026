import React, { useEffect, useMemo, useState } from 'react';
import './styles.css';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Toolbar, Box, CircularProgress } from '@mui/material';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState, AppDispatch, checkAuthStatus } from './store';
import { Header, LoginForm, RegisterForm } from './components';
import { HomePage, ProfilePage, FeedbackPage, AdminPanel, PostsPage, LabPage } from './pages';

const buildTheme = (dark: boolean) =>
  createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: { main: '#1976d2' },
      secondary: { main: '#f57c00' },
      success: { main: '#388e3c' },
      divider: dark ? '#404040' : '#e0e0e0',
      background: dark
        ? { default: '#1a1a1a', paper: '#2d2d2d' }
        : { default: '#f5f5f5', paper: '#ffffff' },
      ...(dark && {
        text: { primary: '#e0e0e0', secondary: '#b0b0b0' },
      }),
    },
    typography: { fontFamily: 'Arial, sans-serif' },
    shape: { borderRadius: 8 },
    components: {
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: 6 },
        },
      },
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

const Loader: React.FC = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="200px"
  >
    <CircularProgress size={40} />
  </Box>
);


const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useSelector((state: RootState) => state.auth);
  if (user) return <>{children}</>;
  if (token) return <Loader />;
  return <Navigate to="/login" replace />;
};

const LoginRoute: React.FC = () => {
  const navigate = useNavigate();
  return <LoginForm onSuccess={() => navigate('/')} />;
};

const RegisterRoute: React.FC = () => {
  const navigate = useNavigate();
  return <RegisterForm onSuccess={() => navigate('/')} />;
};

const AppContent: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('darkMode') !== 'false',
  );

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    document.body.dataset.theme = darkMode ? 'dark' : 'light';
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const theme = useMemo(() => buildTheme(darkMode), [darkMode]);
  const toggleDarkMode = () => setDarkMode((current) => !current);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="app">
          <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
          <Toolbar />
          <main className="main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/feedback"
                element={
                  <ProtectedRoute>
                    <FeedbackPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts"
                element={
                  <ProtectedRoute>
                    <PostsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<LoginRoute />} />
              <Route path="/register" element={<RegisterRoute />} />
              <Route path="/labs/lab1" element={<LabPage lab={1} />} />
              <Route path="/labs/lab2" element={<LabPage lab={2} />} />
              <Route path="/labs/lab3" element={<LabPage lab={3} />} />
              <Route path="/labs/lab4" element={<LabPage lab={4} />} />
              <Route path="/labs/lab5" element={<LabPage lab={5} />} />
              <Route path="/labs/lab6" element={<LabPage lab={6} />} />
              <Route path="/labs/lab7" element={<LabPage lab={7} />} />
              <Route
                path="/labs/lab9"
                element={
                  <ProtectedRoute>
                    <PostsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  );
};

const App: React.FC = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
);

export default App;
