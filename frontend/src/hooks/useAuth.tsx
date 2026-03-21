import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser } from '../../../shared/types';
import apiService from '../services/api';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Authentication Provider Component
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = apiService.getAuthToken();
        if (token) {
          const userData = await apiService.getCurrentUser();
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        apiService.clearAuthToken();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      console.log('[useAuth] Calling login with email:', email);
      const response = await apiService.login(email, password);
      console.log('[useAuth] Login response:', response);
      
      if (response.success && response.user && response.token) {
        setUser(response.user);
        apiService.setAuthToken(response.token);
        console.log('[useAuth] Login successful, token stored, user role:', response.user.role);
        return; // Success!
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (error: any) {
      console.error('[useAuth] Login failed:', error);
      const message = error.response?.data?.error || error.message || 'Login failed completely';
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await apiService.register(name, email, password);
      
      if (response.success) {
        setUser(response.user);
        apiService.setAuthToken(response.token);
      } else {
        throw new Error('Registration failed');
      }
    } catch (error: any) {
      // Extract error message from axios response
      const errorMessage = error.response?.data?.error || error.message || 'Registration failed';
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    apiService.clearAuthToken();
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    setUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook to use authentication context
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
