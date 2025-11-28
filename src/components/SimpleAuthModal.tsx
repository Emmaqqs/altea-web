'use client';

import { useState } from 'react';
import { useAuth } from '@/components/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SimpleAuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, register, isLoading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [registrationStep, setRegistrationStep] = useState(1); // 1: Personal Info, 2: Phone, 3: Password
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [showConfirmButton, setShowConfirmButton] = useState(false);

  // Login form state
  const [loginData, setLoginData] = useState({
    phoneNumber: '',
    password: ''
  });

  // Registration form state
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });

  const resetForm = () => {
    setLoginData({ phoneNumber: '', password: '' });
    setRegisterData({
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      phoneNumber: '',
      password: '',
      confirmPassword: ''
    });
    setRegistrationStep(1);
    setError('');
    setSuccess('');
    setIsPhoneVerified(false);
    setShowConfirmButton(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!loginData.phoneNumber || !loginData.password) {
      setError('Todos los campos son requeridos');
      return;
    }

    const result = await login({ phoneNumber: loginData.phoneNumber, password: loginData.password });
    
    if (result.success) {
      setSuccess(result.message);
      setTimeout(() => {
        handleClose();
      }, 1500);
    } else {
      setError(result.message);
    }
  };

  const handlePersonalInfoNext = () => {
    setError('');
    
    if (!registerData.firstName.trim()) {
      setError('El nombre es requerido');
      return;
    }
    
    if (!registerData.lastName.trim()) {
      setError('Los apellidos son requeridos');
      return;
    }
    
    if (!registerData.dateOfBirth) {
      setError('La fecha de nacimiento es requerida');
      return;
    }
    
    // Validar que sea mayor de edad (18 años)
    const birthDate = new Date(registerData.dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (age < 18 || (age === 18 && monthDiff < 0) || (age === 18 && monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      setError('Debes ser mayor de 18 años para registrarte');
      return;
    }
    
    setRegistrationStep(2);
  };

  const handlePhoneConfirmWhatsApp = async () => {
    setError('');
    
    if (!registerData.phoneNumber.trim()) {
      setError('El número de teléfono es requerido');
      return;
    }
    
    // Validar formato básico de teléfono mexicano (10 dígitos)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(registerData.phoneNumber)) {
      setError('Ingresa un número de teléfono válido (10 dígitos)');
      return;
    }
    
    // Simular envío de código por WhatsApp
    setSuccess('Mensaje enviado por WhatsApp. Revisa tu teléfono y confirma cuando lo hayas recibido.');
    setShowConfirmButton(true);
  };

  const handleConfirmReceived = () => {
    setError('');
    setSuccess('Teléfono verificado correctamente');
    setIsPhoneVerified(true);
    setTimeout(() => {
      setSuccess('');
      setRegistrationStep(3);
    }, 1500);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!registerData.password) {
      setError('La contraseña es requerida');
      return;
    }

    if (registerData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!isPhoneVerified) {
      setError('Debes verificar tu teléfono primero');
      return;
    }

    const result = await register({
      firstName: registerData.firstName,
      lastName: registerData.lastName,
      dateOfBirth: registerData.dateOfBirth,
      phoneNumber: registerData.phoneNumber,
      password: registerData.password,
      confirmPassword: registerData.confirmPassword
    });
    
    if (result.success) {
      setSuccess(result.message);
      setTimeout(() => {
        handleClose();
      }, 1500);
    } else {
      setError(result.message);
    }
  };

  const getRegistrationStepTitle = () => {
    switch (registrationStep) {
      case 1: return 'Información Personal';
      case 2: return 'Verificación de Teléfono';
      case 3: return 'Crear Contraseña';
      default: return 'Crear Cuenta';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {isLogin ? 'Iniciar Sesión' : getRegistrationStepTitle()}
            </h2>
            <button
              onClick={handleClose}
              className="text-slate-500 hover:text-slate-700 text-2xl font-bold"
              disabled={isLoading}
            >
              ×
            </button>
          </div>

          {/* Progress indicator for registration */}
          {!isLogin && (
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    registrationStep >= 1 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    1
                  </div>
                  <div className={`h-1 w-12 ml-2 ${
                    registrationStep > 1 ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}></div>
                </div>
                
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    registrationStep >= 2 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    2
                  </div>
                  <div className={`h-1 w-12 ml-2 ${
                    registrationStep > 2 ? 'bg-indigo-600' : 'bg-slate-200'
                  }`}></div>
                </div>
                
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  registrationStep >= 3 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  3
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Datos</span>
                <span>Teléfono</span>
                <span>Contraseña</span>
              </div>
            </div>
          )}

          {/* Tabs for login/register */}
          {registrationStep === 1 && (
            <div className="flex mb-6 bg-slate-100 rounded-lg p-1">
              <button
                onClick={() => {
                  setIsLogin(true);
                  resetForm();
                }}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  isLogin 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => {
                  setIsLogin(false);
                  resetForm();
                }}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  !isLogin 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Registrarse
              </button>
            </div>
          )}

          {/* Error/Success Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-200 text-green-700 rounded-lg text-sm">
              {success}
            </div>
          )}

          {/* Login Form */}
          {isLogin && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Número de Teléfono
                </label>
                <input
                  type="tel"
                  value={loginData.phoneNumber}
                  onChange={(e) => setLoginData({ ...loginData, phoneNumber: e.target.value })}
                  placeholder="5550000000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Usa: 5550000000 / demo-password para demo
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="Tu contraseña"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading}
                />
              </div>
              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}

          {/* Registration Step 1: Personal Information */}
          {!isLogin && registrationStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={registerData.firstName}
                    onChange={(e) => setRegisterData({ ...registerData, firstName: e.target.value })}
                    placeholder="Tu nombre"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    disabled={isLoading}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Apellidos
                  </label>
                  <input
                    type="text"
                    value={registerData.lastName}
                    onChange={(e) => setRegisterData({ ...registerData, lastName: e.target.value })}
                    placeholder="Tus apellidos"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Fecha de Nacimiento
                </label>
                <input
                  type="date"
                  value={registerData.dateOfBirth}
                  onChange={(e) => setRegisterData({ ...registerData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading}
                  max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Debes ser mayor de 18 años
                </p>
              </div>
              
              <button
                onClick={handlePersonalInfoNext}
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          )}

          {/* Registration Step 2: Phone Verification */}
          {!isLogin && registrationStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Número de Teléfono
                </label>
                <input
                  type="tel"
                  value={registerData.phoneNumber}
                  onChange={(e) => setRegisterData({ ...registerData, phoneNumber: e.target.value })}
                  placeholder="5550000000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading || showConfirmButton || isPhoneVerified}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Solo números, sin espacios ni guiones
                </p>
              </div>
              
              {!showConfirmButton && (
                <button
                  onClick={handlePhoneConfirmWhatsApp}
                  disabled={isLoading}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.785"/>
                  </svg>
                  <span>Confirmar en WhatsApp</span>
                </button>
              )}
              
              {showConfirmButton && (
                <button
                  onClick={handleConfirmReceived}
                  disabled={isLoading}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Ya confirmé
                </button>
              )}
              
              <button
                onClick={() => {
                  setRegistrationStep(1);
                  setShowConfirmButton(false);
                }}
                className="w-full bg-slate-200 text-slate-700 py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Volver
              </button>
            </div>
          )}

          {/* Registration Step 3: Password Creation */}
          {!isLogin && registrationStep === 3 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                <p className="text-green-700 text-sm">
                  ✓ Teléfono verificado correctamente
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                  placeholder="Repite tu contraseña"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  disabled={isLoading}
                />
              </div>
              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </button>
              
              <button
                type="button"
                onClick={() => setRegistrationStep(2)}
                className="w-full bg-slate-200 text-slate-700 py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Volver
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}