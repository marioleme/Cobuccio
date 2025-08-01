'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Account, AuthContextType, LoginData, UserCreateData } from '@/types';
import dataService from '@/lib/dataService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check for existing session
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        try {
          const userData: User = JSON.parse(savedUser);
          setUser(userData);
          const userAccount = dataService.getAccountByUserId(userData.id);
          setAccount(userAccount);
        } catch (error) {
          console.error('Error loading saved user:', error);
          localStorage.removeItem('currentUser');
        }
      }
    }
    setLoading(false);
  }, []);

  const login = async (data: LoginData): Promise<{ success: boolean; error?: string }> => {
    try {
      const foundUser = dataService.findUserByEmail(data.email);
      if (!foundUser) {
        return { success: false, error: 'Usuário não encontrado' };
      }
      
      if (foundUser.password !== data.password) {
        return { success: false, error: 'Senha incorreta' };
      }

      setUser(foundUser);
      const userAccount = dataService.getAccountByUserId(foundUser.id);
      setAccount(userAccount);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('currentUser', JSON.stringify(foundUser));
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const register = async (userData: UserCreateData): Promise<{ success: boolean; error?: string }> => {
    try {
      const existingUser = dataService.findUserByEmail(userData.email);
      if (existingUser) {
        return { success: false, error: 'Email já cadastrado' };
      }

      const result = dataService.createUser(userData);
      if (!result.success || !result.data) {
        return { success: false, error: result.error || 'Erro ao criar usuário' };
      }

      const newUser = result.data;
      setUser(newUser);
      const userAccount = dataService.getAccountByUserId(newUser.id);
      setAccount(userAccount);
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('currentUser', JSON.stringify(newUser));
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const logout = (): void => {
    setUser(null);
    setAccount(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
    }
  };

  const refreshAccount = (): void => {
    if (user) {
      const userAccount = dataService.getAccountByUserId(user.id);
      setAccount(userAccount);
    }
  };

  const value: AuthContextType = {
    user,
    account,
    loading,
    login,
    register,
    logout,
    refreshAccount
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};