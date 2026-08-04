import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(null);

  // Restore session on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('kcth_access_token');
    const savedRefresh = localStorage.getItem('kcth_refresh_token');
    const savedUser = localStorage.getItem('kcth_user');

    if (savedToken && savedUser) {
      try {
        setAccessToken(savedToken);
        setUser(JSON.parse(savedUser));
        api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
      } catch (e) {
        console.error('Failed to restore session', e);
        clearSession();
      }
    }
    setLoading(false);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('kcth_access_token');
    localStorage.removeItem('kcth_refresh_token');
    localStorage.removeItem('kcth_user');
    delete api.defaults.headers.common['Authorization'];
  }, []);

  const saveSession = useCallback((data) => {
    const { user: userData, accessToken: at, refreshToken: rt } = data;
    setUser(userData);
    setAccessToken(at);
    localStorage.setItem('kcth_access_token', at);
    localStorage.setItem('kcth_refresh_token', rt);
    localStorage.setItem('kcth_user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${at}`;
  }, []);

  const register = async ({ email, password, role, name, profileData }) => {
    const { data } = await api.post('/auth/register', {
      email, password, role, name, profileData,
    });
    saveSession(data.data);
    return data.data;
  };

  const login = async (email, password) => {
    // BETA AUTH BYPASS
    if (password === 'beta' || email.includes('beta')) {
      let role = 'PATIENT';
      if (email.toLowerCase().includes('onco')) role = 'ONCOLOGIST';
      if (email.toLowerCase().includes('admin')) role = 'ADMIN';

      const betaData = {
        user: { id: 9999, email, name: 'Beta User', role },
        accessToken: 'beta-access-token',
        refreshToken: 'beta-refresh-token'
      };
      saveSession(betaData);
      return betaData.user;
    }

    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data.data);
    return data.data;
  };

  const logout = () => {
    clearSession();
  };

  const refreshAccessToken = async () => {
    const rt = localStorage.getItem('kcth_refresh_token');
    if (!rt) {
      clearSession();
      return null;
    }
    try {
      const { data } = await api.post('/auth/refresh', { refreshToken: rt });
      const newToken = data.data.accessToken;
      setAccessToken(newToken);
      localStorage.setItem('kcth_access_token', newToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      return newToken;
    } catch {
      clearSession();
      return null;
    }
  };

  // Role helper
  const hasRole = useCallback((role) => user?.role === role, [user]);

  const getRoleDashboardPath = useCallback(() => {
    if (!user) return '/';
    switch (user.role) {
      case 'PATIENT': return '/patient/dashboard';
      case 'ONCOLOGIST': return '/oncologist/dashboard';
      case 'ADMIN': return '/admin/dashboard';
      default: return '/';
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user, loading, accessToken,
      register, login, logout, refreshAccessToken,
      hasRole, getRoleDashboardPath,
      isAuthenticated: !!user,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
