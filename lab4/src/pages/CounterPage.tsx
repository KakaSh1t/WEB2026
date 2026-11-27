import React from 'react';
import { useStore } from '../hooks/useStore';
import { useTheme } from '../context/ThemeContext';
import StoreTest from '../components/StoreTest';

const CounterPage: React.FC = () => {
  const { theme } = useTheme();
  const { state, increment, decrement, reset } = useStore();

  return (
    <div className={`counter-page ${theme}`}>
      <div className="page-header">
        <h1>Redux-like Store</h1>
        <p>Демонстрация управления состоянием через actions, reducers и store</p>
      </div>

      <div className="counter-demo">

        <section className="main-counter">
          <h2>Счетчик с Redux Pattern</h2>
          <div className="counter-display">
            <div className="counter-value">
              <span className="big-number">{state.counter}</span>
              <span className="counter-label">текущее значение</span>
            </div>
          </div>

          <div className="counter-controls">
            <button
              onClick={decrement}
              className="btn-counter btn-decrement"
            >
              <span className="btn-text">Уменьшить</span>
            </button>

            <button
              onClick={() => reset(0)}
              className="btn-counter btn-reset"
            >
              <span className="btn-text">Сброс</span>
            </button>

            <button
              onClick={increment}
              className="btn-counter btn-increment"
            >
              <span className="btn-text">Увеличить</span>
            </button>
          </div>
        </section>

        <StoreTest />

        <section className="quick-actions">
          <h3>Быстрые действия</h3>
          <div className="action-buttons">
            <button onClick={() => reset(10)} className="btn-quick">
              Установить 10
            </button>
            <button onClick={() => reset(100)} className="btn-quick">
              Установить 100
            </button>
            <button onClick={() => {
              for(let i = 0; i < 5; i++) decrement();
            }} className="btn-quick">
              -5 (прямое действие)
            </button>
            <button onClick={() => {
              for(let i = 0; i < 5; i++) increment();
            }} className="btn-quick">
              +5 (прямое действие)
            </button>
          </div>
        </section>

        <section className="redux-info">
          <h2>Как работает Redux Pattern</h2>

          <div className="info-steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Action (Действие)</h4>
                <p>Объект, описывающий что произошло. Содержит тип и, возможно, данные.</p>
                <code className="code-example">
                  {'{ type: "INCREMENT" }'}<br/>
                                  <br />
                  {'{ type: "SET_VALUE", payload: 42 }'}
                </code>
              </div>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Reducer (Редьюсер)</h4>
                <p>Функция, которая принимает текущее состояние и действие, возвращает новое состояние.</p>
                <code className="code-example">
                                  {'const reducer = (state, action) => {'}
                                  <br />
                                  {'  switch(action.type) {'}
                                  <br />
                                  {'    case "INCREMENT": return {...state, count: state.count + 1}'}
                                  <br />
                  {'  }'}<br/>
                  {'}'}
                </code>
              </div>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Store (Хранилище)</h4>
                <p>Объект, который содержит состояние приложения и позволяет:</p>
                <ul>
                  <li>Получать текущее состояние: <code>store.getState()</code></li>
                  <li>Отправлять действия: <code>store.dispatch(action)</code></li>
                  <li>Подписываться на изменения: <code>store.subscribe(listener)</code></li>
                </ul>
              </div>
             </div>
          </div>
        </section>

        <section className="action-examples">
          <h3>Реализованные Actions</h3>
          <div className="actions-list">
            <div className="action-item">
              <code>increment()</code>
              <span>Увеличивает счетчик на 1</span>
            </div>
            <div className="action-item">
              <code>decrement()</code>
              <span>Уменьшает счетчик на 1</span>
            </div>
            <div className="action-item">
              <code>reset(value?)</code>
              <span> Сбрасывает счетчик (по умолчанию 0)</span>
            </div>
          </div>
        </section>

        <section className="benefits">
          <h3>Преимущества Redux Pattern</h3>
          <div className="benefits-grid">
            <div className="benefit">
              <h4> Предсказуемость</h4>
              <p>Состояние изменяется только через actions, что делает изменения предсказуемыми</p>
            </div>
            <div className="benefit">
              <h4> Отладка</h4>
              <p>Легко отследить, как и когда изменилось состояние</p>
            </div>
            <div className="benefit">
              <h4> Тестируемость</h4>
              <p>Reducer - чистая функция, легко тестируется</p>
            </div>
            <div className="benefit">
              <h4> Временные путешествия</h4>
              <p>Возможность откатывать действия и воспроизводить состояние</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CounterPage;
