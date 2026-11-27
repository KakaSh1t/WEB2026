import { useCallback, useState } from 'react';
import { AuthProvider, useAuth, useLoginState } from './AuthContext';
import AuthForm from './AuthForm';
import Feedback from './Feedback';

const UserProfile = () => {
  const { user, logout } = useAuth();

  const handleLogout = useCallback(() => {
    if (window.confirm('Вы уверены, что хотите выйти?')) logout();
  }, [logout]);

  return (
    <div className="profile">
      <div>
        <strong>{user.name}</strong>
        <div className="muted">
          {user.role === 'admin' ? 'Администратор' : 'Пользователь'} · {user.email}
        </div>
      </div>
      <button className="btn btn--danger" onClick={handleLogout}>
        Выйти
      </button>
    </div>
  );
};

const MainApp = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <h2>Добро пожаловать, {user.name}!</h2>
      <Feedback />
    </div>
  );
};

const AuthScreen = () => {
  const [mode, setMode] = useState('login');

  return (
    <AuthForm
      key={mode}
      mode={mode}
      onSwitch={() => setMode(mode === 'login' ? 'register' : 'login')}
    />
  );
};

const AppContent = () => {
  const isLoggedIn = useLoginState();

  return (
    <div className="app">
      <header className="header">
        <h1>Лабораторная работа 5</h1>
        {isLoggedIn && <UserProfile />}
      </header>

      <main className="main">{isLoggedIn ? <MainApp /> : <AuthScreen />}</main>

      <footer className="footer">
        © {new Date().getFullYear()} Лабораторные работы по веб-разработке
      </footer>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
