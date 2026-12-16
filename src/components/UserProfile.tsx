"use client";

import { useState, useCallback } from 'react';
import { useAuth } from '@/components/AuthContext';
import { IneValidationResult } from '@/types';
import IneValidation from './IneValidation';
import ZoneSelector from './ZoneSelector';

// Datos mock para las zonas del usuario
const mockUserZones = [
  {
    id: '1',
    name: 'Mi Casa',
    center: { lat: 19.4326, lng: -99.1332 },
    radiusKm: 2,
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z',
    alerts: 5
  },
  {
    id: '2',
    name: 'Trabajo',
    center: { lat: 19.4284, lng: -99.1276 },
    radiusKm: 1.5,
    isActive: true,
    createdAt: '2024-01-20T14:20:00Z',
    alerts: 2
  },
  {
    id: '3',
    name: 'Casa de los Padres',
    center: { lat: 19.4400, lng: -99.1400 },
    radiusKm: 3,
    isActive: false,
    createdAt: '2024-02-01T09:15:00Z',
    alerts: 0
  }
];

interface Zone {
  id: string;
  name: string;
  center: { lat: number; lng: number };
  radiusKm: number;
  isActive: boolean;
  createdAt: string;
  alerts: number;
}

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'ine-validation' | 'zones'>('profile');
  const [showIneValidation, setShowIneValidation] = useState(false);
  const [zones, setZones] = useState<Zone[]>(mockUserZones);
  const [showZoneSelector, setShowZoneSelector] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);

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

  const handleZoneSave = useCallback((zoneData: { center: { lat: number; lng: number }; radiusKm: number }) => {
    if (editingZone) {
      // Editar zona existente
      setZones(prev => prev.map(z => 
        z.id === editingZone.id 
          ? { ...z, center: zoneData.center, radiusKm: zoneData.radiusKm }
          : z
      ));
    } else {
      // Crear nueva zona
      const newZone: Zone = {
        id: Date.now().toString(),
        name: `Zona ${zones.length + 1}`,
        center: zoneData.center,
        radiusKm: zoneData.radiusKm,
        isActive: true,
        createdAt: new Date().toISOString(),
        alerts: 0
      };
      setZones(prev => [...prev, newZone]);
    }
    setShowZoneSelector(false);
    setEditingZone(null);
  }, [editingZone, zones.length]);

  const handleEditZone = useCallback((zone: Zone) => {
    setEditingZone(zone);
    setShowZoneSelector(true);
  }, []);

  const handleDeleteZone = useCallback((zoneId: string) => {
    setZones(prev => prev.filter(z => z.id !== zoneId));
  }, []);

  const handleToggleZone = useCallback((zoneId: string) => {
    setZones(prev => prev.map(z => 
      z.id === zoneId ? { ...z, isActive: !z.isActive } : z
    ));
  }, []);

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
              Mi Perfil
            </button>
            <button
              onClick={() => setActiveTab('zones')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'zones'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <i className="ph ph-map-pin mr-2"></i>
              Mis Zonas ({zones.filter(z => z.isActive).length})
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
            <ProfileTab user={user} onLogout={logout} updateUser={updateUser} />
          )}

          {activeTab === 'zones' && (
            <ZonesTab 
              zones={zones}
              onAddZone={() => {
                setEditingZone(null);
                setShowZoneSelector(true);
              }}
              onEditZone={handleEditZone}
              onDeleteZone={handleDeleteZone}
              onToggleZone={handleToggleZone}
            />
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

      {/* Zone Selector Modal */}
      {showZoneSelector && (
        <ZoneSelector
          isOpen={true}
          onClose={() => {
            setShowZoneSelector(false);
            setEditingZone(null);
          }}
          onZoneSave={handleZoneSave}
          initialZone={editingZone ? {
            center: editingZone.center,
            radiusKm: editingZone.radiusKm
          } : null}
        />
      )}
    </div>
  );
}

function ProfileTab({ user, onLogout, updateUser }: { user: any; onLogout: () => void; updateUser: (user: any) => void }) {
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

function ZonesTab({ 
  zones, 
  onAddZone, 
  onEditZone, 
  onDeleteZone, 
  onToggleZone 
}: {
  zones: Zone[];
  onAddZone: () => void;
  onEditZone: (zone: Zone) => void;
  onDeleteZone: (zoneId: string) => void;
  onToggleZone: (zoneId: string) => void;
}) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getZoneStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-gray-100 text-gray-600 border-gray-200';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header con botón agregar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Mis Zonas de Monitoreo</h3>
          <p className="text-gray-600 text-sm mt-1">
            Gestiona las áreas que quieres monitorear para recibir alertas y reportes.
          </p>
        </div>
        <button
          onClick={onAddZone}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <i className="ph ph-plus mr-2"></i>
          Agregar Zona
        </button>
      </div>

      {/* Lista de zonas */}
      {zones.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ph ph-map-pin text-gray-400 text-2xl"></i>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No tienes zonas configuradas</h4>
          <p className="text-gray-600 mb-6">
            Agrega tu primera zona para comenzar a recibir alertas y reportes de áreas específicas.
          </p>
          <button
            onClick={onAddZone}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center mx-auto"
          >
            <i className="ph ph-plus mr-2"></i>
            Agregar Primera Zona
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
            >
              {/* Header de la zona */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900">{zone.name}</h4>
                  <p className="text-sm text-gray-500">
                    Creada el {formatDate(zone.createdAt)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getZoneStatusColor(zone.isActive)}`}>
                    {zone.isActive ? 'Activa' : 'Inactiva'}
                  </span>
                  <div className="relative">
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                      <i className="ph ph-dots-three-vertical"></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Información de la zona */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Centro:</span>
                  <span className="text-gray-900 font-mono text-xs">
                    {zone.center.lat.toFixed(4)}, {zone.center.lng.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Radio:</span>
                  <span className="text-gray-900">{zone.radiusKm} km</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Alertas:</span>
                  <span className={`font-semibold ${zone.alerts > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {zone.alerts}
                  </span>
                </div>
              </div>

              {/* Indicador visual del estado */}
              <div className="mb-4">
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <div className={`w-2 h-2 rounded-full ${zone.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                  <span>
                    {zone.isActive 
                      ? 'Monitoreando eventos' 
                      : 'Monitoreo pausado'
                    }
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex space-x-2">
                  <button
                    onClick={() => onToggleZone(zone.id)}
                    className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                      zone.isActive
                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {zone.isActive ? 'Pausar' : 'Activar'}
                  </button>
                  <button
                    onClick={() => onEditZone(zone)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium hover:bg-blue-200 transition-colors"
                  >
                    Editar
                  </button>
                </div>
                <button
                  onClick={() => onDeleteZone(zone.id)}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs font-medium hover:bg-red-200 transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resumen de zonas */}
      {zones.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h5 className="font-semibold text-blue-900 mb-2">Resumen</h5>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-900">{zones.length}</div>
              <div className="text-blue-700">Total zonas</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-700">{zones.filter(z => z.isActive).length}</div>
              <div className="text-blue-700">Activas</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-red-700">{zones.reduce((sum, z) => sum + z.alerts, 0)}</div>
              <div className="text-blue-700">Alertas totales</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}