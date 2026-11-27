import React, { useState } from 'react';
import {
  BottomNavigation,
  BottomNavigationAction,
  Button,
  Card,
  CardContent,
  Container,
  ContainerProps,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Snackbar,
  Toolbar,
  Typography,
} from '@mui/material';
import { Home, KeyboardArrowUp, Person, RateReview } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store';
import Header from './Header';
import { FeedbackForm } from './Feedback';

/* Страница: контейнер + заголовок */
export const Page: React.FC<{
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

/* Карточка с заголовком и линией под ним */
export const Section: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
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

/* Диалог подтверждения (удаление, блокировка) */
export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  color?: 'error' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}> = ({ open, title, text, confirmLabel, color = 'error', onConfirm, onClose }) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <Typography>{text}</Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Отмена</Button>
      <Button variant="contained" color={color} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
);

/* Нижнее меню: быстрые действия */
const BottomBar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useAppSelector((s) => s.auth.user);
  const [dialog, setDialog] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <>
      <Paper
        square
        elevation={0}
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: (t) => t.zIndex.appBar, borderTop: 1, borderColor: 'divider' }}
      >
        <BottomNavigation showLabels value={pathname}>
          <BottomNavigationAction label="Главная" value="/" icon={<Home />} onClick={() => navigate('/')} />
          <BottomNavigationAction
            label="Отзыв"
            icon={<RateReview />}
            onClick={() => (user ? setDialog(true) : navigate('/login'))}
          />
          <BottomNavigationAction
            label="Наверх"
            icon={<KeyboardArrowUp />}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />
          <BottomNavigationAction label="О себе" value="/profile" icon={<Person />} onClick={() => navigate('/profile')} />
        </BottomNavigation>
      </Paper>

      <Dialog open={dialog} onClose={() => setDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Быстрый отзыв</DialogTitle>
        <DialogContent>
          <FeedbackForm
            onSent={() => {
              setDialog(false);
              setSent(true);
            }}
          />
        </DialogContent>
      </Dialog>

      <Snackbar
        open={sent}
        autoHideDuration={3000}
        onClose={() => setSent(false)}
        message="Отзыв отправлен"
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </>
  );
};

const Layout: React.FC<{
  darkMode: boolean;
  onToggleTheme: () => void;
  children: React.ReactNode;
}> = ({ darkMode, onToggleTheme, children }) => (
  <div className="app">
    <Header darkMode={darkMode} onToggleTheme={onToggleTheme} />
    <Toolbar />
    <main className="main">{children}</main>
    <BottomBar />
  </div>
);

export default Layout;
