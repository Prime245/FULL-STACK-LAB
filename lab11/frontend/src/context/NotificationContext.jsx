import React, { createContext, useCallback, useContext, useReducer, useRef } from 'react';

const NotificationContext = createContext(null);

function notificationReducer(state, action) {
  switch (action.type) {
    case 'PUSH_NOTIFICATION':
      // Keep latest 3 notifications clean and non-cluttered
      return [action.payload, ...state].slice(0, 3);
    case 'DISMISS_NOTIFICATION':
      return state.filter((item) => item.id !== action.payload);
    case 'CLEAR_ALL':
      return [];
    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [notifications, dispatch] = useReducer(notificationReducer, []);
  const timersRef = useRef(new Map());

  const dismissNotification = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    dispatch({ type: 'DISMISS_NOTIFICATION', payload: id });
  }, []);

  const notify = useCallback(
    (message, variant = 'success', durationMs = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      dispatch({
        type: 'PUSH_NOTIFICATION',
        payload: { id, message, variant },
      });

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          timersRef.current.delete(id);
          dispatch({ type: 'DISMISS_NOTIFICATION', payload: id });
        }, durationMs);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [],
  );

  return (
    <NotificationContext.Provider
      value={{ notifications, notify, dismissNotification }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return ctx;
}
