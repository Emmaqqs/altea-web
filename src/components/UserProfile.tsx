"use client";

import { useState, useCallback } from 'react';
import { useAuth } from '@/components/AuthContext';
import { IneValidationResult } from '@/types';
import IneValidation from './IneValidation';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user, updateUser, logout, requestVIP, promoteToSuperCitizen } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'ine-validation'>('profile');
  const [showIneValidation, setShowIneValidation] = useState(false);

  const handleIneValidationComplete = useCallback((result: IneValidationResult) => {
    if (user) {
      const updatedUser = {
        ...user,
        ineValidation: {
          isValidated: result.isValid,
          validatedAt: result.isValid ? new Date().toISOString() : undefined,
          validationResult: result,
        },
      };
      
      updateUser(updatedUser);
      setShowIneValidation(false);
      setActiveTab('profile');
    }
  }, [user, updateUser]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Mi Perfil</h2>
              <p className="text-gray-600">
                {user.profile?.fullName || `${user.firstName} ${user.lastName}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <i className="ph ph-x text-xl"></i>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="mt-6 flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'profile'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ph ph-user mr-2"></i>
              Información Personal
            </button>
            <button
              onClick={() => setActiveTab('ine-validation')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'ine-validation'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ph ph-identification-card mr-2"></i>
              Validación INE
              {user.ineValidation?.isValidated && (
                <i className="ph ph-check-circle text-green-500 ml-1"></i>
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'profile' && (
            <ProfileTab user={user} onLogout={logout} requestVIP={requestVIP} promoteToSuperCitizen={promoteToSuperCitizen} updateUser={updateUser} />
          )}

          {activeTab === 'ine-validation' && (
            <IneValidationTab
              user={user}
              showValidation={showIneValidation}
              onStartValidation={() => setShowIneValidation(true)}
              onValidationComplete={handleIneValidationComplete}
              onCloseValidation={() => setShowIneValidation(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ user, onLogout, requestVIP, promoteToSuperCitizen, updateUser }: { user: any; onLogout: () => void; requestVIP?: () => Promise<any>; promoteToSuperCitizen?: () => Promise<any>; updateUser: (user: any) => void }) {
  return (
    <div className="p-6 space-y-6">
      {/* User Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
            {user.firstName.charAt(0)}{user.lastName.charAt(0)}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {user.firstName} {user.lastName}
            </h3>
            <p className="text-gray-600">{user.phoneNumber}</p>
            <div className="flex items-center mt-2">
              {user.ineValidation?.isValidated ? (
                <div className="flex items-center text-green-600">
                  <i className="ph ph-check-circle mr-1"></i>
                  <span className="text-sm font-medium">Usuario Verificado</span>
                </div>
              ) : (
                <div className="flex items-center text-orange-600">
                  <i className="ph ph-warning-circle mr-1"></i>
                  <span className="text-sm font-medium">Pendiente de Verificación</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Nombre</label>
            <p className="text-gray-900">{user.firstName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Apellidos</label>
            <p className="text-gray-900">{user.lastName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Nacimiento</label>
            <p className="text-gray-900">
              {new Date(user.dateOfBirth).toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Teléfono</label>
            <p className="text-gray-900">{user.phoneNumber}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Miembro desde</label>
            <p className="text-gray-900">
              {new Date(user.createdAt).toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Verification Status */}
      {user.ineValidation?.isValidated && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <i className="ph ph-check-circle text-green-600 text-xl mt-0.5"></i>
            <div>
              <h4 className="text-lg font-semibold text-green-900">Cuenta Verificada</h4>
              <p className="text-green-700 mt-1">
                Tu identidad ha sido verificada el{' '}
                {new Date(user.ineValidation.validatedAt!).toLocaleDateString('es-MX', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              {user.ineValidation.validationResult && (
                <div className="mt-3 text-sm">
                  <div className="flex items-center space-x-4">
                    <span className="text-green-600">
                      <strong>Confianza:</strong> {user.ineValidation.validationResult.confidence}%
                    </span>
                    <span className="text-green-600">
                      <strong>Coincidencia facial:</strong> {user.ineValidation.validationResult.faceMatch.confidence.toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="border-t border-gray-200 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h5 className="text-sm font-medium text-gray-600">Rol</h5>
            <p className="text-sm text-gray-900">{user.role || 'Ciudadano'}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Reputación</p>
            <p className="text-sm font-semibold">{user.reputation ?? 0}</p>
          </div>
        </div>

        {/* Role actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {user.role !== 'vip' && (
            <button
              onClick={async () => {
                if (!requestVIP) return;
                await requestVIP();
                // fetch the updated user from localStorage
                const stored = localStorage.getItem('auth_user');
                if (stored) updateUser(JSON.parse(stored));
              }}
              className="w-full bg-yellow-500 text-white py-2.5 px-4 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              Solicitar VIP
            </button>
          )}

          {user.role !== 'super_citizen' && (
            <button
              onClick={async () => {
                if (!promoteToSuperCitizen) return;
                const res = await promoteToSuperCitizen();
                if (res.success) {
                  const stored = localStorage.getItem('auth_user');
                  if (stored) updateUser(JSON.parse(stored));
                } else {
                  alert(res.message);
                }
              }}
              className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Solicitar Superciudadano
            </button>
          )}
        </div>
        <button
          onClick={onLogout}
          className="w-full bg-red-600 text-white py-2.5 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center"
        >
          <i className="ph ph-sign-out mr-2"></i>
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

function IneValidationTab({ 
  user, 
  showValidation, 
  onStartValidation, 
  onValidationComplete, 
  onCloseValidation 
}: {
  user: any;
  showValidation: boolean;
  onStartValidation: () => void;
  onValidationComplete: (result: IneValidationResult) => void;
  onCloseValidation: () => void;
}) {
  if (showValidation) {
    return (
      <div className="p-6">
        <IneValidation 
          onValidationComplete={onValidationComplete}
          onClose={onCloseValidation}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {user.ineValidation?.isValidated ? (
        // Already validated
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ph ph-check-circle text-green-600 text-3xl"></i>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">INE Validado</h3>
          <p className="text-gray-600 mb-6">
            Tu credencial de elector ha sido verificada exitosamente
          </p>
          
          {user.ineValidation.validationResult && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 max-w-lg mx-auto">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Confianza general:</span>
                  <span className="text-sm font-semibold text-green-600">
                    {user.ineValidation.validationResult.confidence}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Coincidencia facial:</span>
                  <span className="text-sm font-semibold text-green-600">
                    {user.ineValidation.validationResult.faceMatch.confidence.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Fecha de validación:</span>
                  <span className="text-sm text-gray-600">
                    {new Date(user.ineValidation.validatedAt!).toLocaleDateString('es-MX')}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={onStartValidation}
            className="mt-6 px-6 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Validar de nuevo
          </button>
        </div>
      ) : (
        // Not validated yet
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ph ph-identification-card text-orange-600 text-3xl"></i>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Valida tu INE</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Para completar tu perfil y acceder a todas las funciones, necesitas validar tu 
            credencial de elector usando nuestro sistema de verificación biométrica.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-lg mx-auto mb-6">
            <h4 className="font-semibold text-blue-900 mb-3">¿Qué necesitas?</h4>
            <ul className="text-sm text-blue-800 space-y-2 text-left">
              <li className="flex items-center">
                <i className="ph ph-check-circle text-blue-600 mr-2"></i>
                Foto clara de la parte frontal de tu INE
              </li>
              <li className="flex items-center">
                <i className="ph ph-check-circle text-blue-600 mr-2"></i>
                Foto clara de la parte trasera de tu INE
              </li>
              <li className="flex items-center">
                <i className="ph ph-check-circle text-blue-600 mr-2"></i>
                Una selfie para verificación biométrica
              </li>
              <li className="flex items-center">
                <i className="ph ph-check-circle text-blue-600 mr-2"></i>
                Buena iluminación y sin reflejos
              </li>
            </ul>
          </div>

          <button
            onClick={onStartValidation}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center mx-auto"
          >
            <i className="ph ph-identification-card mr-2"></i>
            Validar INE
          </button>
        </div>
      )}
    </div>
  );
}