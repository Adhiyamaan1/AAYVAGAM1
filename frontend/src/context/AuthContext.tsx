import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, clearTokens, getToken, setTokens } from '../lib/api';
import type { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role?: UserRole) => Promise<User>;
  register: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: 'student' | 'teacher' | 'technician';
    identifier?: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await apiFetch<User>('/auth/profile/');
      setUser(profile);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (email: string, password: string, role?: UserRole) => {
    const res = await apiFetch<{ access: string; refresh: string; user: User }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: 'student' | 'teacher' | 'technician';
    identifier?: string;
    phone?: string;
  }) => {
    const res = await apiFetch<{ access: string; refresh: string; user: User }>('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setTokens(res.access, res.refresh);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
