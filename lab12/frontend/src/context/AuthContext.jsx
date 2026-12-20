import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import { authApi, setUnauthorizedHandler } from '../api/shopnestApi';
import { useNotification } from './NotificationContext';

const TOKEN_KEY = 'shopnestToken';
const OFFLINE_USER_KEY = 'shopnestOfflineSession';
const OFFLINE_USERS_DB_KEY = 'shopnestOfflineUsers';

const AuthContext = createContext(null);

const initialAuthState = {
  user: null,
  token: localStorage.getItem(TOKEN_KEY) || null,
  isOfflineMode: false,
  initializing: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_RESTORED':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isOfflineMode: Boolean(action.payload.isOfflineMode),
        initializing: false,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isOfflineMode: Boolean(action.payload.isOfflineMode),
        initializing: false,
      };
    case 'AUTH_LOGOUT':
      return {
        user: null,
        token: null,
        isOfflineMode: false,
        initializing: false,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);
  const { notify } = useNotification();

  // Register global 401 unauthorized handler for JWT expiration
  useEffect(() => {
    setUnauthorizedHandler(() => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(OFFLINE_USER_KEY);
      dispatch({ type: 'AUTH_LOGOUT' });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // Restore session on mount via GET /api/auth/me
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        if (active) {
          dispatch({
            type: 'AUTH_RESTORED',
            payload: { user: null, token: null, isOfflineMode: false },
          });
        }
        return;
      }

      if (savedToken === 'offline-demo-token') {
        try {
          const savedUser = JSON.parse(
            localStorage.getItem(OFFLINE_USER_KEY) || 'null',
          );
          if (active && savedUser) {
            dispatch({
              type: 'AUTH_RESTORED',
              payload: {
                user: savedUser,
                token: savedToken,
                isOfflineMode: true,
              },
            });
            return;
          }
        } catch {
          // ignore malformed local storage
        }
      }

      try {
        const me = await authApi.me(savedToken);
        if (active) {
          dispatch({
            type: 'AUTH_RESTORED',
            payload: { user: me, token: savedToken, isOfflineMode: false },
          });
        }
      } catch {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(OFFLINE_USER_KEY);
        dispatch({ type: 'AUTH_LOGOUT' });
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const signup = useCallback(
    async ({ name, email, password }) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();

      try {
        const res = await authApi.signup({
          name: cleanName,
          email: cleanEmail,
          password,
        });
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.removeItem(OFFLINE_USER_KEY);
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: res.user, token: res.token, isOfflineMode: false },
        });
        notify('Account created in PostgreSQL. You are now logged in.');
        return res.user;
      } catch (err) {
        if (!err.isNetworkError) throw err;

        // Offline React state fallback when NestJS server is not running
        const users = JSON.parse(
          localStorage.getItem(OFFLINE_USERS_DB_KEY) || '[]',
        );
        if (users.some((u) => u.email === cleanEmail)) {
          throw new Error(
            'An account with this email already exists in local state.',
          );
        }
        const demoUser = {
          id: `local-${Date.now()}`,
          name: cleanName,
          email: cleanEmail,
        };
        users.push({ ...demoUser, password });
        localStorage.setItem(OFFLINE_USERS_DB_KEY, JSON.stringify(users));
        localStorage.setItem(TOKEN_KEY, 'offline-demo-token');
        localStorage.setItem(OFFLINE_USER_KEY, JSON.stringify(demoUser));

        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: demoUser,
            token: 'offline-demo-token',
            isOfflineMode: true,
          },
        });
        notify('Account created in local React state (API offline mode).', 'info');
        return demoUser;
      }
    },
    [notify],
  );

  const login = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();

      try {
        const res = await authApi.login({ email: cleanEmail, password });
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.removeItem(OFFLINE_USER_KEY);
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: res.user, token: res.token, isOfflineMode: false },
        });
        notify(`Welcome back, ${res.user.name}!`);
        return res.user;
      } catch (err) {
        if (!err.isNetworkError) throw err;

        const users = JSON.parse(
          localStorage.getItem(OFFLINE_USERS_DB_KEY) || '[]',
        );
        const found = users.find(
          (u) => u.email === cleanEmail && u.password === password,
        );
        if (!found) {
          throw new Error(
            'Backend is offline and no matching local account was found. Please Sign Up first.',
          );
        }
        const demoUser = { id: found.id, name: found.name, email: found.email };
        localStorage.setItem(TOKEN_KEY, 'offline-demo-token');
        localStorage.setItem(OFFLINE_USER_KEY, JSON.stringify(demoUser));

        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: demoUser,
            token: 'offline-demo-token',
            isOfflineMode: true,
          },
        });
        notify(
          `Logged in as ${demoUser.name} (local React state mode).`,
          'info',
        );
        return demoUser;
      }
    },
    [notify],
  );

  const logout = useCallback(
    async (silent = false) => {
      if (state.token && !state.isOfflineMode) {
        await authApi.logout(state.token).catch(() => {});
      }
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(OFFLINE_USER_KEY);
      dispatch({ type: 'AUTH_LOGOUT' });
      if (!silent) {
        notify('You have logged out.', 'secondary');
      }
    },
    [state.token, state.isOfflineMode, notify],
  );

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        isAuthenticated: Boolean(state.user),
        isOfflineMode: state.isOfflineMode,
        initializing: state.initializing,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
