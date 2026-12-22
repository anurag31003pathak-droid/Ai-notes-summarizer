import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ains_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ains_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ains_token')));
  const [systemStatus, setSystemStatus] = useState({
    dbMode: 'demo',
    aiMode: 'demo',
    isDemoMode: true,
    checked: false,
  });

  const fetchHealth = useCallback(async () => {
    try {
      const data = await api.health();
      setSystemStatus({
        dbMode: data.dbMode,
        aiMode: data.aiMode,
        isDemoMode: data.isDemoMode,
        checked: true,
      });
    } catch {
      setSystemStatus((prev) => ({ ...prev, checked: true }));
    }
  }, []);

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('ains_token', newToken);
    localStorage.setItem('ains_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('ains_token');
    localStorage.removeItem('ains_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('ains_token')) {
      setLoading(false);
      return null;
    }
    try {
      const data = await api.getProfile();
      setUser(data.user);
      localStorage.setItem('ains_user', JSON.stringify(data.user));
      return data;
    } catch (error) {
      if (error.status === 401) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    fetchHealth();
    refreshProfile();
  }, [fetchHealth, refreshProfile]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    persistSession(data.token, data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    persistSession(data.token, data.user);
    return data;
  };

  const demoLogin = async () => {
    const data = await api.demoLogin();
    persistSession(data.token, data.user);
    return data;
  };

  const updateUserProfile = async (payload) => {
    const data = await api.updateProfile(payload);
    setUser(data.user);
    localStorage.setItem('ains_user', JSON.stringify(data.user));
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        systemStatus,
        login,
        register,
        demoLogin,
        logout,
        refreshProfile,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
