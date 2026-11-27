import React, { useState, useEffect } from 'react';

interface TimerState {
  count: number;
  isRunning: boolean;
  mountTime: string;
}

const LifecycleDemo: React.FC = () => {
  const [timerState, setTimerState] = useState<TimerState>({
    count: 0,
    isRunning: false,
    mountTime: ''
  });

  const [unmountToggle, setUnmountToggle] = useState(true);

  useEffect(() => {
    console.log('Компонент смонтирован (Mounted)');
    const now = new Date().toLocaleTimeString();
    setTimerState(prev => ({ ...prev, mountTime: now }));

    return () => {
      console.log(' Компонент будет размонтирован (Will Unmount)');
    };
  }, []);

  useEffect(() => {
    if (timerState.mountTime) {
      console.log(' Компонент обновлен (Updated)');
    }
  }, [timerState.count, timerState.isRunning]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timerState.isRunning) {
      interval = setInterval(() => {
        setTimerState(prev => ({
          ...prev,
          count: prev.count + 1
        }));
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [timerState.isRunning]);

  const startTimer = () => {
    setTimerState(prev => ({ ...prev, isRunning: true }));
  };

  const stopTimer = () => {
    setTimerState(prev => ({ ...prev, isRunning: false }));
  };

  const resetTimer = () => {
    setTimerState(prev => ({ ...prev, count: 0 }));
  };

  const toggleUnmount = () => {
    setUnmountToggle(prev => !prev);
  };

  if (!unmountToggle) {
    return (
      <div className="lifecycle-demo unmounted">
        <h3> Компонент размонтирован</h3>
        <button onClick={toggleUnmount}> Смонтировать снова</button>
      </div>
    );
  }

  return (
    <div className="lifecycle-demo">
      <h3> Демонстрация жизненного цикла useEffect</h3>

      <div className="timer-display">
        <div className="time-value">
           {timerState.count} секунд
        </div>
        <div className="mount-info">
          Смонтирован: {timerState.mountTime || 'Загрузка...'}
        </div>
      </div>

      <div className="timer-controls">
        <button
          onClick={startTimer}
          disabled={timerState.isRunning}
          className="btn-start"
        >
           Старт
        </button>
        <button
          onClick={stopTimer}
          disabled={!timerState.isRunning}
          className="btn-stop"
        >
           Стоп
        </button>
        <button
          onClick={resetTimer}
          className="btn-reset"
        >
           Сброс
        </button>
      </div>

      <div className="lifecycle-actions">
        <button
          onClick={toggleUnmount}
          className="btn-unmount"
        >
           Размонтировать компонент
        </button>
      </div>

      <div className="lifecycle-info">
        <h4> Жизненный цикл компонента:</h4>
        <ul>
          <li><strong>Mount (Монтирование):</strong> Компонент появляется на экране</li>
          <li><strong>Update (Обновление):</strong> Изменение состояния или пропсов</li>
          <li><strong>Unmount (Размонтирование):</strong> Компонент удаляется с экрана</li>
        </ul>
      </div>

      <div className="console-log">
        <h4> Логи в консоли:</h4>
        <p>Откройте Developer Tools (F12) и перейдите на вкладку Console</p>
        <p>Следите за сообщениями при монтировании, обновлении и размонтировании</p>
      </div>
    </div>
  );
};

export default LifecycleDemo;
