import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, User } from '../api/authApi';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (name: string, phone: string, password: string, email?: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('cropvise_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('cropvise_token');
      if (storedToken) {
        try {
          const currentUser = await authApi.me();
          setUser(currentUser);
        } catch {
          localStorage.removeItem('cropvise_token');
          localStorage.removeItem('cropvise_user');
          setToken(null);
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (phone: string, password: string) => {
    const data = await authApi.login({ phone, password });
    localStorage.setItem('cropvise_token', data.access_token);
    setToken(data.access_token);
    setUser(data.user);
  };

  const register = async (name: string, phone: string, password: string, email?: string) => {
    const data = await authApi.register({ name, phone, password, email });
    localStorage.setItem('cropvise_token', data.access_token);
    setToken(data.access_token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('cropvise_token');
    localStorage.removeItem('cropvise_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const currentUser = await authApi.me();
    setUser(currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
