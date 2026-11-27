import { Provider } from 'react-redux';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './theme';
import { store } from './store';
import { CounterPage, HooksPage, ThemePage } from './pages';

const links = [
  { to: '/', label: 'Тема' },
  { to: '/hooks', label: 'Хуки' },
  { to: '/counter', label: 'Счетчик' },
];

const Menu = () => (
  <nav className="menu">
    <strong>Лабораторная работа 4</strong>
    {links.map(({ to, label }) => (
      <NavLink key={to} to={to} end>
        {label}
      </NavLink>
    ))}
  </nav>
);

const Content = () => (
  <main className="content">
    <Routes>
      <Route path="/" element={<ThemePage />} />
      <Route path="/hooks" element={<HooksPage />} />
      <Route path="/counter" element={<CounterPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </main>
);

const App = () => (
  <Provider store={store}>
    <ThemeProvider>
      <BrowserRouter>
        <div className="app">
          <Menu />
          <Content />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  </Provider>
);

export default App;
