"use client";

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, AuthSession, LoginRequest, RegisterRequest, AuthResponse, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'CLEAR_ERROR' };

interface AuthContextType extends AuthState {
  login: (credentials: LoginRequest) => Promise<AuthResponse>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  logout: () => void;
  updateUser: (user: User) => void;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
  requestVIP: () => Promise<{ success: boolean; message: string }>; // request VIP subscription
  promoteToSuperCitizen: () => Promise<{ success: boolean; message: string }>; // promote if criteria met
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };
    case 'AUTH_ERROR':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload,
      };
    case 'AUTH_LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        isLoading: false,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('auth_user');

      if (token && userStr) {
        const user = JSON.parse(userStr);
        
        // For now, just validate locally stored data
        // TODO: Validate token with backend when available
        // Ensure role default
        if (!user.role) {
          user.role = UserRole.Citizen;
        }

        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user, token },
        });
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      dispatch({ type: 'AUTH_LOGOUT' });
    }
  };

  const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const result: AuthResponse = await response.json();

      if (result.success && result.user && result.token) {
        // Store auth data
        localStorage.setItem('auth_token', result.token);
        localStorage.setItem('auth_user', JSON.stringify(result.user));

        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: result.user, token: result.token },
        });
      } else {
        dispatch({
          type: 'AUTH_ERROR',
          payload: result.message || 'Error al iniciar sesión',
        });
      }

      return result;
    } catch (error) {
      const message = 'Error de conexión. Intenta de nuevo.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const register = async (data: RegisterRequest): Promise<AuthResponse> => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result: AuthResponse = await response.json();

      if (result.success && result.user && result.token) {
        // Store auth data
        // default role
        if (!result.user.role) {
          result.user.role = UserRole.Citizen;
        }
        localStorage.setItem('auth_token', result.token);
        localStorage.setItem('auth_user', JSON.stringify(result.user));

        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: result.user, token: result.token },
        });
      } else {
        dispatch({
          type: 'AUTH_ERROR',
          payload: result.message || 'Error al crear cuenta',
        });
      }

      return result;
    } catch (error) {
      const message = 'Error de conexión. Intenta de nuevo.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const requestVIP = async () => {
    // Mock implementation: mark subscription request pending
    dispatch({ type: 'AUTH_START' });
    try {
      const user = state.user;
      if (!user) throw new Error('Not authenticated');
      // Simulate async check and approval workflow
      await new Promise((r) => setTimeout(r, 800));
      const updated: User = { ...user, subscription: { tier: 'vip', expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() }, role: UserRole.VIP };
      localStorage.setItem('auth_user', JSON.stringify(updated));
      dispatch({ type: 'UPDATE_USER', payload: updated });
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: updated, token: state.token ?? '' } });
      return { success: true, message: 'VIP subscription activated (mock)' };
    } catch (error: any) {
      dispatch({ type: 'AUTH_ERROR', payload: error.message || 'Error al solicitar VIP' });
      return { success: false, message: error?.message || 'Error' };
    }
  };

  const promoteToSuperCitizen = async () => {
    // Mock: validate promotion criteria (reputation/validationCount)
    dispatch({ type: 'AUTH_START' });
    try {
      const user = state.user;
      if (!user) throw new Error('Not authenticated');
      // require at least 10 validations and reputation >= 80 (mock logic)
      const validations = user.validationCount ?? 0;
      const reputation = user.reputation ?? 0;
      if (validations < 10 || reputation < 80) {
        dispatch({ type: 'AUTH_ERROR', payload: 'No cumples los requisitos para Superciudadano' });
        return { success: false, message: 'Requisitos no cumplidos' };
      }
      const updated: User = { ...user, role: UserRole.SuperCitizen };
      localStorage.setItem('auth_user', JSON.stringify(updated));
      dispatch({ type: 'UPDATE_USER', payload: updated });
      dispatch({ type: 'AUTH_SUCCESS', payload: { user: updated, token: state.token ?? '' } });
      return { success: true, message: 'Usuario promovido a Superciudadano (mock)' };
    } catch (error: any) {
      dispatch({ type: 'AUTH_ERROR', payload: error.message || 'Error al promover usuario' });
      return { success: false, message: error?.message || 'Error' };
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    dispatch({ type: 'AUTH_LOGOUT' });
  };

  const updateUser = (user: User) => {
    localStorage.setItem('auth_user', JSON.stringify(user));
    dispatch({ type: 'UPDATE_USER', payload: user });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    clearError,
    checkAuthStatus,
    requestVIP,
    promoteToSuperCitizen,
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