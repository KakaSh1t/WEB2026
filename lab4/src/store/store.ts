export interface State {
  counter: number;
}

export interface Action {
  type: 'INCREMENT' | 'DECREMENT' | 'RESET';
  payload?: number;
}

export const counterReducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'INCREMENT':
      return {
        counter: state.counter + 1
      };
    case 'DECREMENT':
      return {
        counter: state.counter - 1
      };
    case 'RESET':
      return {
        counter: action.payload || 0
      };
    default:
      return state;
  }
};

export class Store {
  private state: State;
  private listeners: ((state: State) => void)[] = [];

  constructor(initialState: State) {
    this.state = initialState;
  }

  getState(): State {
    return this.state;
  }

  dispatch(action: Action): void {
    this.state = counterReducer(this.state, action);
    this.notifyListeners();
  }

  subscribe(listener: (state: State) => void): () => void {
    this.listeners.push(listener);

    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.state));
  }
}

export const increment = (): Action => ({ type: 'INCREMENT' });
export const decrement = (): Action => ({ type: 'DECREMENT' });
export const reset = (value?: number): Action => ({ type: 'RESET', payload: value });
