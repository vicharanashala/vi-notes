import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page load
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('vn_token');
      const stored = localStorage.getItem('vn_user');
      if (token && stored) {
        try {
          setUser(JSON.parse(stored));
          const { data } = await authAPI.getMe();
          setUser(data.user);
          localStorage.setItem('vn_user', JSON.stringify(data.user));
        } catch {
          localStorage.removeItem('vn_token');
          localStorage.removeItem('vn_user');
          setUser(null);
        }
      }
      setLoading(false);
    };
    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login(email, password);
    localStorage.setItem('vn_token', data.token);
    localStorage.setItem('vn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (email, password) => {
    const { data } = await authAPI.register(email, password);
    localStorage.setItem('vn_token', data.token);
    localStorage.setItem('vn_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('vn_token');
    localStorage.removeItem('vn_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};