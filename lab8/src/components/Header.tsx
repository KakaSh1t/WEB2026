import React, { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AdminPanelSettings,
  Assignment,
  Build,
  Code,
  Dashboard,
  DarkMode,
  Feedback as FeedbackIcon,
  Home,
  LightMode,
  Login,
  Logout,
  Menu as MenuIcon,
  Palette,
  Person,
  Storage,
  TableChart,
  Web,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { logoutUser, useAppDispatch, useAppSelector } from '../store';
import { labs } from '../labs';

const labIcons = [<Code />, <Web />, <Dashboard />, <Palette />, <Build />, <Storage />, <Assignment />, <TableChart />];

const pages = [
  { path: '/', label: 'Главная', icon: <Home /> },
  { path: '/profile', label: 'О себе', icon: <Person /> },
  { path: '/feedback', label: 'Отзывы', icon: <FeedbackIcon /> },
];

const adminPage = { path: '/admin', label: 'Админ', icon: <AdminPanelSettings /> };

const navSx = (active: boolean) => ({
  bgcolor: active ? 'var(--accent)' : 'transparent',
  color: active ? 'var(--on-accent)' : 'text.secondary',
  '&:hover': { bgcolor: active ? 'var(--accent)' : 'action.hover' },
});

const Header: React.FC<{ darkMode: boolean; onToggleTheme: () => void }> = ({ darkMode, onToggleTheme }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const items = user?.role === 'admin' ? [...pages, adminPage] : pages;

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  return (
    <>
      <AppBar position="fixed">
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <IconButton edge="start" color="inherit" aria-label="Меню" onClick={() => setOpen(true)}>
              <MenuIcon />
            </IconButton>

            <Typography
              component="span"
              noWrap
              onClick={() => navigate('/')}
              sx={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.2rem', cursor: 'pointer', flexGrow: 1 }}
            >
              Lab 8
            </Typography>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
              {items.map((p) => (
                <Button key={p.path} startIcon={p.icon} onClick={() => navigate(p.path)} sx={navSx(pathname === p.path)}>
                  {p.label}
                </Button>
              ))}
            </Box>

            <Tooltip title={darkMode ? 'Светлая тема' : 'Тёмная тема'}>
              <IconButton color="inherit" onClick={onToggleTheme} aria-label="Сменить тему">
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Tooltip>

            {user ? (
              <>
                <Typography variant="body2" noWrap sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 140 }}>
                  {user.name}
                </Typography>
                <Tooltip title="Выйти">
                  <IconButton color="inherit" onClick={() => dispatch(logoutUser())} aria-label="Выйти">
                    <Logout />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Button color="inherit" startIcon={<Login />} onClick={() => navigate('/login')}>
                Войти
              </Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer open={open} onClose={() => setOpen(false)} sx={{ '& .MuiDrawer-paper': { width: 280, maxWidth: '85vw' } }}>
        <Box sx={{ p: 2 }}>
          <Typography fontWeight="bold" sx={{ color: 'var(--accent)' }}>
            Лабораторные работы
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Выберите работу для просмотра
          </Typography>
        </Box>
        <Divider />
        <List>
          {labs.map((lab, i) => (
            <ListItemButton key={lab.id} selected={pathname === `/labs/${lab.id}`} onClick={() => go(`/labs/${lab.id}`)}>
              <ListItemIcon>{labIcons[i]}</ListItemIcon>
              <ListItemText primary={`Лабораторная работа ${lab.id}`} secondary={lab.subtitle} />
            </ListItemButton>
          ))}
        </List>
        <Divider />
        <List dense>
          {items.map((p) => (
            <ListItemButton key={p.path} selected={pathname === p.path} onClick={() => go(p.path)}>
              <ListItemIcon>{p.icon}</ListItemIcon>
              <ListItemText primary={p.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>
    </>
  );
};

export default Header;
