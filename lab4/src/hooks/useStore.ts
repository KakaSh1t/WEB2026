import { useState, useEffect } from 'react';
import { Store, State, Action, increment, decrement, reset } from '../store/store';

let store: Store;

export const getStore = (): Store => {
  if (!store) {
    store = new Store({ counter: 0 });
  }
  return store;
};

export const useStore = () => {
  const [state, setState] = useState<State>(() => getStore().getState());

  useEffect(() => {
    const unsubscribe = getStore().subscribe((newState) => {
      setState(newState);
    });

    return unsubscribe;
  }, []);

  const dispatch = (action: Action) => {
    getStore().dispatch(action);
  };

  const incrementAction = () => dispatch(increment());
  const decrementAction = () => dispatch(decrement());
  const resetAction = (value?: number) => dispatch(reset(value));

  return {
    state,
    dispatch,
    increment: incrementAction,
    decrement: decrementAction,
    reset: resetAction
  };
};
