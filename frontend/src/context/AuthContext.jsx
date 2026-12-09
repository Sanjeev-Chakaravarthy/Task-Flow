import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/auth.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!token && !!user;

  const fetchProfile = useCallback(async () => {
    try {
      const res = await authService.getProfile();
      // Server response: { success, data: { user } } or { success, data: user }
      const userData = res?.data?.user || res?.data || res?.user || res;
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      // Read OAuth tokens from the URL fragment; fragments are not sent in HTTP requests.
      const fragment = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
      const params = new URLSearchParams(fragment || window.location.search);
      const urlToken = params.get('token');
      const urlRefreshToken = params.get('refreshToken');

      if (urlToken) {
        localStorage.setItem('token', urlToken);
        setToken(urlToken);
        if (urlRefreshToken) {
          localStorage.setItem('refreshToken', urlRefreshToken);
        }
        // Scrub OAuth tokens from both query and fragment history.
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('token');
        cleanUrl.searchParams.delete('refreshToken');
        cleanUrl.hash = '';
        window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search);
      }

      const storedToken = localStorage.getItem('token') || urlToken;
      if (storedToken) {
        setToken(storedToken);
        await fetchProfile();
      }
      setLoading(false);
    };
    init();
  }, [fetchProfile]);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    // res is axios response.data = server envelope: { success, data: { user, accessToken, refreshToken } }
    const payload = res?.data || res;
    const accessToken = payload?.accessToken || payload?.token;
    const refreshToken = payload?.refreshToken;
    const userData = payload?.user;

    if (accessToken) {
      localStorage.setItem('token', accessToken);
      setToken(accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } else {
      await fetchProfile();
    }

    return res;
  };

  const register = async (name, email, password) => {
    const res = await authService.register({ name, email, password });
    return res;
  };

  const googleLogin = async (token, isMock = false, mockPayload = null) => {
    const res = await authService.googleLogin({ token, isMock, mockPayload });
    const payload = res?.data || res;
    const accessToken = payload?.accessToken || payload?.token;
    const refreshToken = payload?.refreshToken;
    const userData = payload?.user;

    if (accessToken) {
      localStorage.setItem('token', accessToken);
      setToken(accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } else {
      await fetchProfile();
    }
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Always clear local state even if API call fails
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    googleLogin,
    logout,
    fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
