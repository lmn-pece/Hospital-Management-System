import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  role: 'admin' | 'customer';
  name: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const USER_STORAGE_KEY = 'user';
const TOKEN_STORAGE_KEY = 'token';

const readStoredValue = (key: string) => {
  const sessionValue = sessionStorage.getItem(key);
  if (sessionValue) {
    return sessionValue;
  }

  const legacyLocalValue = localStorage.getItem(key);
  if (legacyLocalValue) {
    sessionStorage.setItem(key, legacyLocalValue);
    localStorage.removeItem(key);
    return legacyLocalValue;
  }

  return null;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = readStoredValue(USER_STORAGE_KEY);
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser);
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => readStoredValue(TOKEN_STORAGE_KEY));

  const login = (user: User, token: string) => {
    setUser(user);
    setToken(token);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  };

  const isAuthenticated = !!user && !!token;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
