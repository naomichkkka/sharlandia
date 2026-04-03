import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import {
  fetchCurrentUser,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
  updateProfile as apiUpdateProfile
} from '../services/api';

export const AuthState = {
  INITIAL: 'initial',
  LOADING: 'loading',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  ERROR: 'error'
};

const useAuthHook = () => {
  const [authState, setAuthState] = useState(AuthState.INITIAL);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const refreshUser = useCallback(async () => {
    const response = await fetchCurrentUser();

    if (response?.user) {
      setUser(response.user);
      setAuthState(AuthState.AUTHENTICATED);
      return response.user;
    }

    setUser(null);
    setAuthState(AuthState.UNAUTHENTICATED);
    return null;
  }, []);

  useEffect(() => {
    const bootstrapAuth = async () => {
      setAuthState(AuthState.LOADING);
      await refreshUser();
    };

    bootstrapAuth();
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
    setAuthState(AuthState.LOADING);
    setError(null);

    try {
      const response = await apiLogin(email, password);

      if (response?.user) {
        setUser(response.user);
        setAuthState(AuthState.AUTHENTICATED);
        return { success: true };
      }

      const message = response?.error || 'Не удалось войти';
      setError(message);
      setAuthState(AuthState.ERROR);
      return { success: false, error: message };
    } catch (err) {
      console.error('Ошибка входа:', err);
      const message = 'Ошибка соединения. Проверьте подключение к интернету.';
      setError(message);
      setAuthState(AuthState.ERROR);
      return { success: false, error: message };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setAuthState(AuthState.LOADING);
    setError(null);

    try {
      const response = await apiRegister(name, email, password);

      if (response?.user) {
        setUser(response.user);
        setAuthState(AuthState.AUTHENTICATED);
        return { success: true };
      }

      const message = response?.error || 'Не удалось зарегистрироваться';
      setError(message);
      setAuthState(AuthState.ERROR);
      return { success: false, error: message };
    } catch (err) {
      console.error('Ошибка регистрации:', err);
      const message = 'Ошибка соединения. Попробуйте ещё раз.';
      setError(message);
      setAuthState(AuthState.ERROR);
      return { success: false, error: message };
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    setError(null);

    try {
      const response = await apiUpdateProfile(payload);

      if (response?.user) {
        setUser(response.user);
        setAuthState(AuthState.AUTHENTICATED);
        return { success: true, user: response.user };
      }

      const message = response?.error || 'Не удалось обновить профиль';
      setError(message);
      return { success: false, error: message };
    } catch (err) {
      console.error('Ошибка обновления профиля:', err);
      const message = 'Ошибка соединения. Попробуйте ещё раз.';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    setError(null);
    setAuthState(AuthState.UNAUTHENTICATED);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    if (authState === AuthState.ERROR) {
      setAuthState(user ? AuthState.AUTHENTICATED : AuthState.UNAUTHENTICATED);
    }
  }, [authState, user]);

  const isAuthenticated = authState === AuthState.AUTHENTICATED;
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager' || user?.role === 'admin';
  const isLoading = authState === AuthState.LOADING || authState === AuthState.INITIAL;

  return {
    user,
    authState,
    error,
    isAuthenticated,
    isAdmin,
    isManager,
    isLoading,
    login,
    register,
    updateProfile,
    refreshUser,
    logout,
    clearError
  };
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const auth = useAuthHook();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default useAuthHook;
