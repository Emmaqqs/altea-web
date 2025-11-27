'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (phoneNumber: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (userData: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    phoneNumber: string;
    password: string;
  }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user data
const mockUsers: User[] = [
  {
    id: '1',
    firstName: 'Juan',
    lastName: 'Pérez García',
    dateOfBirth: '1990-05-15',
    phoneNumber: '5550000000',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    profile: {
      fullName: 'Juan Pérez García'
    }
  }
];

const mockPasswords: Record<string, string> = {
  '5550000000': 'demo-password'
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('altea_user');
    const savedToken = localStorage.getItem('altea_token');
    
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('altea_user');
        localStorage.removeItem('altea_token');
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (phoneNumber: string, password: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      // Find user in mock data
      const foundUser = mockUsers.find(u => u.phoneNumber === phoneNumber);
      
      if (!foundUser) {
        setIsLoading(false);
        return { success: false, message: 'Usuario no encontrado' };
      }
      
      if (mockPasswords[phoneNumber] !== password) {
        setIsLoading(false);
        return { success: false, message: 'Contraseña incorrecta' };
      }
      
      // Mock token
      const token = `mock-token-${Date.now()}`;
      
      // Save to localStorage
      localStorage.setItem('altea_user', JSON.stringify(foundUser));
      localStorage.setItem('altea_token', token);
      
      setUser(foundUser);
      setIsLoading(false);
      
      return { success: true, message: 'Sesión iniciada correctamente' };
    } catch (error) {
      setIsLoading(false);
      return { success: false, message: 'Error interno del servidor' };
    }
  };

  const register = async (userData: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    phoneNumber: string;
    password: string;
  }): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      // Check if user already exists
      const existingUser = mockUsers.find(u => u.phoneNumber === userData.phoneNumber);
      
      if (existingUser) {
        setIsLoading(false);
        return { success: false, message: 'Este número de teléfono ya está registrado' };
      }
      
      // Create new user
      const newUser: User = {
        id: (mockUsers.length + 1).toString(),
        firstName: userData.firstName,
        lastName: userData.lastName,
        dateOfBirth: userData.dateOfBirth,
        phoneNumber: userData.phoneNumber,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profile: {
          fullName: `${userData.firstName} ${userData.lastName}`
        }
      };
      
      // Add to mock data
      mockUsers.push(newUser);
      mockPasswords[userData.phoneNumber] = userData.password;
      
      // Mock token
      const token = `mock-token-${Date.now()}`;
      
      // Save to localStorage
      localStorage.setItem('altea_user', JSON.stringify(newUser));
      localStorage.setItem('altea_token', token);
      
      setUser(newUser);
      setIsLoading(false);
      
      return { success: true, message: 'Cuenta creada exitosamente' };
    } catch (error) {
      setIsLoading(false);
      return { success: false, message: 'Error interno del servidor' };
    }
  };

  const logout = () => {
    localStorage.removeItem('altea_user');
    localStorage.removeItem('altea_token');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};