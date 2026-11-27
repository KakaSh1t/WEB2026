import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Button from '../components/Button';

interface Message {
  text: string;
  ok: boolean;
}

const Lab1 = () => {
  const [loaded, setLoaded] = useState(true);
  const [counter, setCounter] = useState(0);
  const [login, setLogin] = useState(() => localStorage.getItem('savedLogin') ?? '');
  const [password, setPassword] = useState(() => localStorage.getItem('savedPassword') ?? '');
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleClear = () => {
    setLogin('');
    setPassword('');
    setMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const l = login.trim();
    const p = password.trim();

    if (l === 'admin' && p === 'admin') {
      setMessage({ text: 'Успешная авторизация!', ok: true });
      localStorage.setItem('savedLogin', l);
      localStorage.setItem('savedPassword', p);
    } else {
      setMessage({ text: 'Ошибка: неверный логин или пароль!', ok: false });
      localStorage.removeItem('savedLogin');
      localStorage.removeItem('savedPassword');
    }
  };

  return (
    <>
      {loaded && <div className="notice">Страница полностью загружена!</div>}

      <div className="card">
        <h3>Счетчик</h3>
        <div className="counter">{counter}</div>
        <div className="buttons">
          <Button variant="success" onClick={() => setCounter(counter + 1)}>
            Увеличить (+1)
          </Button>
          <Button variant="danger" onClick={() => setCounter(counter - 1)}>
            Уменьшить (-1)
          </Button>
        </div>
      </div>

      <div className="card">
        <h3>Форма аутентификации</h3>
        <form onSubmit={handleSubmit}>
          <label>
            Логин:
            <input
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Введите логин"
              required
            />
          </label>
          <label>
            Пароль:
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              required
            />
          </label>
          <div className="buttons">
            <Button variant="secondary" onClick={handleClear}>
              Очистить форму
            </Button>
            <Button type="submit">Войти</Button>
          </div>
        </form>

        {message && (
          <div className={`message ${message.ok ? 'success' : 'error'}`}>
            {message.text}
          </div>
        )}
        <p className="hint">Тестовые данные: login: admin, password: admin</p>
      </div>
    </>
  );
};

export default Lab1;
