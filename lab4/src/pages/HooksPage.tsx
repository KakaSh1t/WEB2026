import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import LifecycleDemo from '../components/LifecycleDemo';

const HooksPage: React.FC = () => {
  const { theme } = useTheme();

  const [counter, setCounter] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [userList, setUserList] = useState<string[]>(['Алексей', 'Мария', 'Иван']);

  const [mountedTime, setMountedTime] = useState('');
  const [localStorageData, setLocalStorageData] = useState('');

  useEffect(() => {
    const now = new Date().toLocaleTimeString();
    setMountedTime(now);
    console.log('HooksPage: Компонент смонтирован в', now);
  }, []);

  useEffect(() => {
    const savedData = localStorage.getItem('lab4-input');
    if (savedData) {
      setLocalStorageData(savedData);
    }
  }, []);

  useEffect(() => {
    if (inputValue) {
      localStorage.setItem('lab4-input', inputValue);
      setLocalStorageData(inputValue);
    }
  }, [inputValue]);

  useEffect(() => {
    console.log('Counter изменился:', counter);
  }, [counter]);

  const incrementCounter = () => setCounter(prev => prev + 1);
  const decrementCounter = () => setCounter(prev => prev - 1);
  const resetCounter = () => setCounter(0);

  const addUser = () => {
    if (inputValue.trim()) {
      setUserList(prev => [...prev, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeUser = (index: number) => {
    setUserList(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className={`hooks-page ${theme}`}>
      <div className="page-header">
        <h1>Демонстрация React Hooks</h1>
        <p>Изучение useState и useEffect с примерами использования</p>
      </div>

      <div className="hooks-demo">

        <section className="demo-section">
          <h2>useState - Управление состоянием</h2>

          <div className="demo-card">
            <h3>Счетчик</h3>
            <div className="counter-display">
              <span className="counter-value">{counter}</span>
            </div>
            <div className="counter-controls">
              <button onClick={decrementCounter} className="btn btn-decrement">-</button>
              <button onClick={resetCounter} className="btn btn-reset">Сброс</button>
              <button onClick={incrementCounter} className="btn btn-increment">+</button>
            </div>
          </div>

          <div className="demo-card">
            <h3>Список пользователей</h3>
            <div className="user-input">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Введите имя пользователя"
                className="user-input-field"
              />
              <button onClick={addUser} className="btn btn-add">Добавить</button>
            </div>
            <ul className="user-list">
              {userList.map((user, index) => (
                <li key={index} className="user-item">
                  <span>{user}</span>
                  <button
                    onClick={() => removeUser(index)}
                    className="btn-remove"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="demo-section">
          <h2>useEffect - Побочные эффекты</h2>

          <div className="demo-card">
            <h3>Информация о монтировании</h3>
            <p>Время монтирования: <strong>{mountedTime}</strong></p>
            <p>Данные из localStorage: <strong>{localStorageData || 'Нет данных'}</strong></p>
          </div>

          <div className="demo-card">
            <h3>Жизненный цикл компонента</h3>
            <LifecycleDemo />
          </div>
        </section>

        <section className="demo-section">
          <h2>Информация о React Hooks</h2>

          <div className="info-grid">
            <div className="info-card">
              <h4>useState</h4>
              <ul>
                <li>Управляет локальным состоянием компонента</li>
                <li>Возвращает массив: [значение, функция установки]</li>
                <li>При изменении вызывает перерисовку компонента</li>
                <li>Можно использовать несколько useState в одном компоненте</li>
              </ul>
            </div>

            <div className="info-card">
              <h4>useEffect</h4>
              <ul>
                <li>Выполняет побочные эффекты после рендеринга</li>
                <li>Заменяет componentDidMount, componentDidUpdate, componentWillUnmount</li>
                <li>Может возвращать cleanup функцию</li>
                <li>Зависимости определяют когда эффект должен перезапускаться</li>
              </ul>
            </div>

            <div className="info-card">
              <h4>Жизненный цикл</h4>
              <ul>
                <li><strong>Mount:</strong> Компонент появляется на экране</li>
                <li><strong>Update:</strong> Изменение состояния или пропсов</li>
                <li><strong>Unmount:</strong> Компонент удаляется с экрана</li>
                <li>useEffect помогает управлять всеми этапами</li>
              </ul>
            </div>

            <div className="info-card">
              <h4>localStorage</h4>
              <ul>
                <li>API браузера для постоянного хранения данных</li>
                <li>Данные сохраняются между сессиями</li>
                <li>useEffect идеально подходит для синхронизации</li>
                <li>Пример: настройки темы, формы, кеш</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HooksPage;
