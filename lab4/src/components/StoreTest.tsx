import React from 'react';
import { useStore } from '../hooks/useStore';

const StoreTest: React.FC = () => {
  const { state, increment, decrement, reset } = useStore();

  return (
    <div style={{ padding: '20px', border: '2px solid #007bff', borderRadius: '8px', margin: '10px' }}>
      <h3>Тест Store</h3>
      <p>Текущее значение счетчика: <strong>{state.counter}</strong></p>
      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <button onClick={decrement} style={{ padding: '10px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>
          -1
        </button>
        <button onClick={() => reset()} style={{ padding: '10px', background: '#ffc107', color: 'black', border: 'none', borderRadius: '4px' }}>
          Сброс
        </button>
        <button onClick={increment} style={{ padding: '10px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}>
          +1
        </button>
      </div>
    </div>
  );
};

export default StoreTest;
