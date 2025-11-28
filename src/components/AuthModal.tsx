"use client";

import { useState, useCallback } from 'react';
import { useAuth } from '@/components/AuthContext';
import { RegistrationState, RegistrationStep } from '@/types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export default function AuthModal({ isOpen, onClose, initialMode = 'login' }: AuthModalProps) {
  const { login, register, isLoading, error, clearError } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  
  // Login state
  const [loginData, setLoginData] = useState({
    phoneNumber: '',
    password: '',
  });

  // Registration state
  const [registrationState, setRegistrationState] = useState<RegistrationState>({
    step: 'personal-info',
    data: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      phoneNumber: '',
      verificationCode: '',
      password: '',
      confirmPassword: '',
    },
    errors: {},
  });

  const [verificationSent, setVerificationSent] = useState(false);

  // Reset states when switching modes
  const switchMode = useCallback((newMode: 'login' | 'register') => {
    setMode(newMode);
    clearError();
    setLoginData({ phoneNumber: '', password: '' });
    setRegistrationState({
      step: 'personal-info',
      data: {
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        phoneNumber: '',
        verificationCode: '',
        password: '',
        confirmPassword: '',
      },
      errors: {},
    });
    setVerificationSent(false);
  }, [clearError]);

  // Handle login
  const handleLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await login(loginData);
    
    if (result.success) {
      onClose();
    }
  }, [login, loginData, onClose]);

  // Handle registration steps
  const handleRegistrationNext = useCallback(async () => {
    const { step, data } = registrationState;
    
    clearError();
    
    switch (step) {
      case 'personal-info':
        // Validate personal info
        const personalErrors: Record<string, string> = {};
        if (!data.firstName.trim()) personalErrors.firstName = 'Nombre es requerido';
        if (!data.lastName.trim()) personalErrors.lastName = 'Apellidos son requeridos';
        if (!data.dateOfBirth) personalErrors.dateOfBirth = 'Fecha de nacimiento es requerida';
        
        if (Object.keys(personalErrors).length > 0) {
          setRegistrationState(prev => ({ ...prev, errors: personalErrors }));
          return;
        }
        
        setRegistrationState(prev => ({ 
          ...prev, 
          step: 'phone-number',
          errors: {} 
        }));
        break;
        
      case 'phone-number':
        // Validate phone number and send verification
        if (!data.phoneNumber.trim()) {
          setRegistrationState(prev => ({ 
            ...prev, 
            errors: { phoneNumber: 'Número de teléfono es requerido' }
          }));
          return;
        }
        
        // Send verification code (simulate API call)
        try {
          const response = await fetch('/api/auth/send-verification', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phoneNumber: data.phoneNumber }),
          });
          
          if (response.ok) {
            setVerificationSent(true);
            setRegistrationState(prev => ({ 
              ...prev, 
              step: 'phone-verification',
              errors: {} 
            }));
          } else {
            const result = await response.json();
            setRegistrationState(prev => ({ 
              ...prev, 
              errors: { phoneNumber: result.message || 'Error al enviar código' }
            }));
          }
        } catch (error) {
          setRegistrationState(prev => ({ 
            ...prev, 
            errors: { phoneNumber: 'Error de conexión' }
          }));
        }
        break;
        
      case 'phone-verification':
        // Verify code
        if (!data.verificationCode.trim()) {
          setRegistrationState(prev => ({ 
            ...prev, 
            errors: { verificationCode: 'Código de verificación es requerido' }
          }));
          return;
        }
        
        try {
          const response = await fetch('/api/auth/verify-phone', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              phoneNumber: data.phoneNumber,
              verificationCode: data.verificationCode 
            }),
          });
          
          if (response.ok) {
            setRegistrationState(prev => ({ 
              ...prev, 
              step: 'password',
              errors: {} 
            }));
          } else {
            const result = await response.json();
            setRegistrationState(prev => ({ 
              ...prev, 
              errors: { verificationCode: result.message || 'Código incorrecto' }
            }));
          }
        } catch (error) {
          setRegistrationState(prev => ({ 
            ...prev, 
            errors: { verificationCode: 'Error de conexión' }
          }));
        }
        break;
        
      case 'password':
        // Validate passwords and complete registration
        const passwordErrors: Record<string, string> = {};
        if (!data.password) passwordErrors.password = 'Contraseña es requerida';
        if (data.password.length < 6) passwordErrors.password = 'Contraseña debe tener al menos 6 caracteres';
        if (data.password !== data.confirmPassword) passwordErrors.confirmPassword = 'Las contraseñas no coinciden';
        
        if (Object.keys(passwordErrors).length > 0) {
          setRegistrationState(prev => ({ ...prev, errors: passwordErrors }));
          return;
        }
        
        // Complete registration
        const result = await register({
          firstName: data.firstName,
          lastName: data.lastName,
          dateOfBirth: data.dateOfBirth,
          phoneNumber: data.phoneNumber,
          password: data.password,
          confirmPassword: data.confirmPassword,
        });
        
        if (result.success) {
          setRegistrationState(prev => ({ ...prev, step: 'completed' }));
          setTimeout(() => {
            onClose();
          }, 2000);
        }
        break;
    }
  }, [registrationState, clearError, register, onClose]);

  const updateRegistrationData = useCallback((field: string, value: string) => {
    setRegistrationState(prev => ({
      ...prev,
      data: { ...prev.data, [field]: value },
      errors: { ...prev.errors, [field]: '' }, // Clear field error
    }));
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <i className="ph ph-x text-xl"></i>
            </button>
          </div>
          
          {mode === 'register' && (
            <div className="mt-4">
              <div className="flex items-center space-x-2">
                {(['personal-info', 'phone-number', 'phone-verification', 'password'] as RegistrationStep[]).map((step, index) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      registrationState.step === step ? 'bg-blue-600 text-white' :
                      index < (['personal-info', 'phone-number', 'phone-verification', 'password'] as RegistrationStep[]).indexOf(registrationState.step) ? 'bg-green-500 text-white' :
                      'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    {index < 3 && <div className="w-8 h-px bg-gray-200 mx-1" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {mode === 'login' ? (
            <LoginForm
              data={loginData}
              onChange={setLoginData}
              onSubmit={handleLogin}
              isLoading={isLoading}
            />
          ) : (
            <RegistrationForm
              state={registrationState}
              onUpdateData={updateRegistrationData}
              onNext={handleRegistrationNext}
              isLoading={isLoading}
              verificationSent={verificationSent}
            />
          )}

          {/* Switch Mode */}
          {registrationState.step === 'personal-info' && (
            <div className="mt-6 text-center border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600">
                {mode === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
              </p>
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="mt-1 text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                {mode === 'login' ? 'Crear cuenta' : 'Iniciar sesión'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Login Form Component
function LoginForm({ 
  data, 
  onChange, 
  onSubmit, 
  isLoading 
}: {
  data: { phoneNumber: string; password: string };
  onChange: (data: { phoneNumber: string; password: string }) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Número de teléfono
        </label>
        <input
          type="tel"
          value={data.phoneNumber}
          onChange={(e) => onChange({ ...data, phoneNumber: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="+52 555 000 0000"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Contraseña
        </label>
        <input
          type="password"
          value={data.password}
          onChange={(e) => onChange({ ...data, password: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="••••••••"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
      >
        {isLoading ? (
          <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
        ) : (
          'Iniciar Sesión'
        )}
      </button>
    </form>
  );
}

// Registration Form Component
function RegistrationForm({ 
  state, 
  onUpdateData, 
  onNext, 
  isLoading,
  verificationSent
}: {
  state: RegistrationState;
  onUpdateData: (field: string, value: string) => void;
  onNext: () => void;
  isLoading: boolean;
  verificationSent: boolean;
}) {
  const { step, data, errors } = state;

  if (step === 'completed') {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="ph ph-check text-green-600 text-2xl"></i>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">¡Cuenta creada!</h3>
        <p className="text-gray-600">Tu cuenta ha sido creada exitosamente.</p>
      </div>
    );
  }

  const getStepTitle = () => {
    switch (step) {
      case 'personal-info': return 'Información Personal';
      case 'phone-number': return 'Número de Teléfono';
      case 'phone-verification': return 'Verificación';
      case 'password': return 'Crear Contraseña';
      default: return '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{getStepTitle()}</h3>
        {step === 'phone-verification' && verificationSent && (
          <p className="text-sm text-gray-600 mt-1">
            Hemos enviado un código de verificación a WhatsApp
          </p>
        )}
      </div>

      {step === 'personal-info' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre(s) *
            </label>
            <input
              type="text"
              value={data.firstName}
              onChange={(e) => onUpdateData('firstName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.firstName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Juan Carlos"
            />
            {errors.firstName && <p className="text-red-600 text-xs mt-1">{errors.firstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Apellidos *
            </label>
            <input
              type="text"
              value={data.lastName}
              onChange={(e) => onUpdateData('lastName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.lastName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="García López"
            />
            {errors.lastName && <p className="text-red-600 text-xs mt-1">{errors.lastName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de Nacimiento *
            </label>
            <input
              type="date"
              value={data.dateOfBirth}
              onChange={(e) => onUpdateData('dateOfBirth', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.dateOfBirth ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.dateOfBirth && <p className="text-red-600 text-xs mt-1">{errors.dateOfBirth}</p>}
          </div>
        </>
      )}

      {step === 'phone-number' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Número de teléfono *
          </label>
          <input
            type="tel"
            value={data.phoneNumber}
            onChange={(e) => onUpdateData('phoneNumber', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.phoneNumber ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="+52 555 000 0000"
          />
          {errors.phoneNumber && <p className="text-red-600 text-xs mt-1">{errors.phoneNumber}</p>}
          <p className="text-xs text-gray-600 mt-1">
            Recibirás un código de verificación por WhatsApp
          </p>
        </div>
      )}

      {step === 'phone-verification' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Código de verificación *
          </label>
          <input
            type="text"
            value={data.verificationCode}
            onChange={(e) => onUpdateData('verificationCode', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.verificationCode ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="123456"
            maxLength={6}
          />
          {errors.verificationCode && <p className="text-red-600 text-xs mt-1">{errors.verificationCode}</p>}
          <p className="text-xs text-gray-600 mt-1">
            Ingresa el código que recibiste por WhatsApp
          </p>
        </div>
      )}

      {step === 'password' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña *
            </label>
            <input
              type="password"
              value={data.password}
              onChange={(e) => onUpdateData('password', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.password ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="••••••••"
            />
            {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirmar contraseña *
            </label>
            <input
              type="password"
              value={data.confirmPassword}
              onChange={(e) => onUpdateData('confirmPassword', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="••••••••"
            />
            {errors.confirmPassword && <p className="text-red-600 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>
        </>
      )}

      <button
        type="button"
        onClick={onNext}
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center justify-center"
      >
        {isLoading ? (
          <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
        ) : (
          step === 'password' ? 'Crear Cuenta' : 'Siguiente'
        )}
      </button>
    </div>
  );
}