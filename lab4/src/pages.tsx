import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTheme } from './theme';
import { add, decrement, increment, reset } from './store';
import type { State } from './store';

export const ThemePage = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <h2>Тема (Context)</h2>
      <div className="card">
        <p>
          Текущая тема: <strong>{theme === 'dark' ? 'Темная' : 'Светлая'}</strong>
        </p>
        <div className="buttons">
          <button className="btn" onClick={toggleTheme}>
            Переключить тему
          </button>
        </div>
      </div>
    </>
  );
};

const Clock = () => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    console.log('Clock: смонтирован');
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);

    return () => {
      clearInterval(timer);
      console.log('Clock: размонтирован');
    };
  }, []);

  return (
    <p>
      Секунд с момента монтирования: <strong>{seconds}</strong>
    </p>
  );
};

export const HooksPage = () => {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');
  const [names, setNames] = useState(['Алексей', 'Мария']);
  const [showClock, setShowClock] = useState(true);
  const [mountedAt, setMountedAt] = useState('');

  useEffect(() => {
    setMountedAt(new Date().toLocaleTimeString());
    console.log('HooksPage: страница смонтирована');

    return () => console.log('HooksPage: страница размонтирована');
  }, []);

  useEffect(() => {
    console.log('Счетчик изменился:', count);
  }, [count]);

  const addName = () => {
    if (!name.trim()) return;
    setNames([...names, name.trim()]);
    setName('');
  };

  return (
    <>
      <h2>Хуки: useState и useEffect</h2>

      <div className="card">
        <h3>useState: счетчик</h3>
        <div className="counter">{count}</div>
        <div className="buttons">
          <button className="btn btn--danger" onClick={() => setCount(count - 1)}>
            −1
          </button>
          <button className="btn btn--secondary" onClick={() => setCount(0)}>
            Сброс
          </button>
          <button className="btn btn--success" onClick={() => setCount(count + 1)}>
            +1
          </button>
        </div>
      </div>

      <div className="card">
        <h3>useState: список</h3>
        <div className="row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Введите имя"
          />
          <button className="btn" onClick={addName}>
            Добавить
          </button>
        </div>
        <ul>
          {names.map((item, i) => (
            <li key={i}>
              {item}
              <button
                className="btn btn--danger"
                onClick={() => setNames(names.filter((_, j) => j !== i))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3>useEffect: монтирование страницы</h3>
        <p>
          Страница смонтирована в <strong>{mountedAt}</strong>
        </p>
        <p className="muted">
          Откройте консоль (F12): сообщение о размонтировании появится при переходе на
          другую страницу.
        </p>
      </div>

      <div className="card">
        <h3>useEffect: монтирование и размонтирование компонента</h3>
        {showClock && <Clock />}
        <div className="buttons">
          <button className="btn" onClick={() => setShowClock(!showClock)}>
            {showClock ? 'Размонтировать' : 'Смонтировать'}
          </button>
        </div>
      </div>
    </>
  );
};

export const CounterPage = () => {
  const counter = useSelector((state: State) => state.counter);
  const dispatch = useDispatch();

  return (
    <>
      <h2>Счетчик (Redux)</h2>
      <div className="card">
        <div className="counter">{counter}</div>
        <div className="buttons">
          <button className="btn btn--danger" onClick={() => dispatch(decrement())}>
            Уменьшить
          </button>
          <button className="btn btn--secondary" onClick={() => dispatch(reset())}>
            Сброс
          </button>
          <button className="btn btn--success" onClick={() => dispatch(increment())}>
            Увеличить
          </button>
        </div>
        <div className="buttons">
          <button className="btn" onClick={() => dispatch(add(5))}>
            +5
          </button>
          <button className="btn" onClick={() => dispatch(add(10))}>
            +10
          </button>
        </div>
        <p className="muted">
          Значение хранится в store и не сбрасывается при переходе между страницами.
        </p>
      </div>
    </>
  );
};
