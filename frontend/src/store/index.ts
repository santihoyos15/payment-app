import { configureStore } from '@reduxjs/toolkit';
import checkoutReducer from './checkoutSlice';

const loadState = (): { checkout: ReturnType<typeof checkoutReducer> } | undefined => {
  try {
    const serializedState = localStorage.getItem('checkoutState');
    if (serializedState === null) {
      return undefined;
    }
    return { checkout: JSON.parse(serializedState) };
  } catch {
    return undefined;
  }
};

const saveState = (state: RootState) => {
  try {
    const serializedState = JSON.stringify(state.checkout);
    localStorage.setItem('checkoutState', serializedState);
  } catch {
    // Ignore write errors
  }
};

const preloadedState = loadState();

export const store = configureStore({
  reducer: {
    checkout: checkoutReducer,
  },
  preloadedState,
});

store.subscribe(() => {
  saveState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
