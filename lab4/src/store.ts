import { legacy_createStore as createStore } from 'redux';

export interface State {
  counter: number;
}

export type Action =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'RESET' }
  | { type: 'ADD'; payload: number };

export const increment = (): Action => ({ type: 'INCREMENT' });
export const decrement = (): Action => ({ type: 'DECREMENT' });
export const reset = (): Action => ({ type: 'RESET' });
export const add = (payload: number): Action => ({ type: 'ADD', payload });

const reducer = (state: State = { counter: 0 }, action: Action): State => {
  switch (action.type) {
    case 'INCREMENT':
      return { counter: state.counter + 1 };
    case 'DECREMENT':
      return { counter: state.counter - 1 };
    case 'RESET':
      return { counter: 0 };
    case 'ADD':
      return { counter: state.counter + action.payload };
    default:
      return state;
  }
};

export const store = createStore(reducer);
