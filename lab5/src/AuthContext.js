import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AUTH_KEY = 'lab5_user';
const USERS_KEY = 'lab5_users';

const DEMO_USERS = [
  { id: 1, name: 'Администратор', email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { id: 2, name: 'Пользователь', email: 'user@example.com', password: 'user123', role: 'user' },
];

export const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => load(AUTH_KEY, null));

  const startSession = useCallback((found) => {
    const { password, ...userData } = found;
    setUser(userData);
    localStorage.setItem(AUTH_KEY, JSON.stringify(userData));
    return { success: true };
  }, []);

  const login = useCallback(
    (email, password) => {
      const found = load(USERS_KEY, DEMO_USERS).find(
        (u) => u.email === email && u.password === password
      );
      return found
        ? startSession(found)
        : { success: false, error: 'Неверный email или пароль' };
    },
    [startSession]
  );

  const register = useCallback(
    (name, email, password) => {
      const users = load(USERS_KEY, DEMO_USERS);
      if (users.some((u) => u.email === email)) {
        return { success: false, error: 'Пользователь с таким email уже существует' };
      }
      const newUser = { id: Date.now(), name, email, password, role: 'user' };
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
      return startSession(newUser);
    },
    [startSession]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return context;
};

// true - пользователь авторизован, false - нет
export const useLoginState = () => useAuth().user !== null;
