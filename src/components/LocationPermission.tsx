'use client';

import React, { useState, useEffect } from 'react';
import { useCurrentLocation } from '@/hooks/useGeolocation';
import dynamic from 'next/dynamic';

// Importar dinámicamente el componente de corrección para evitar SSR issues
const LocationCorrection = dynamic(() => import('./LocationCorrection'), { 
  ssr: false,
  loading: () => <div>Cargando mapa...</div>
});

interface LocationPermissionProps {
  onLocationGranted?: (location: { latitude: number; longitude: number }) => void;
  onLocationDenied?: () => void;
  className?: string;
  contextTitle?: string;
  contextMessage?: string;
  showRadiusInfo?: boolean;
}

export default function LocationPermission({ 
  onLocationGranted, 
  onLocationDenied, 
  className = '',
  contextTitle = "Ubicación activada",
  contextMessage = "Mostrando contenido relevante en un radio de tu ubicación",
  showRadiusInfo = true
}: LocationPermissionProps) {
  const [showLocationCorrection, setShowLocationCorrection] = useState(false);
  const [locationGrantedCalled, setLocationGrantedCalled] = useState(false);
  
  // Debug para el modal
  useEffect(() => {
    console.log('🔍 Modal showLocationCorrection:', showLocationCorrection);
  }, [showLocationCorrection]);
  
  const { 
    location, 
    loading, 
    error, 
    permission, 
    requestLocation, 
    setManualLocation,
    reset,
    hasLocation 
  } = useCurrentLocation();

  // Función para actualizar ubicación manualmente
  const handleLocationUpdate = (newLocation: { latitude: number; longitude: number; accuracy: number; timestamp: number }) => {
    // Actualizar el estado del hook
    setManualLocation(newLocation);
    
    // Marcar que se ha concedido ubicación y llamar callback si existe
    if (onLocationGranted && !locationGrantedCalled) {
      console.log('📍 LocationPermission: Llamando onLocationGranted desde handleLocationUpdate');
      setLocationGrantedCalled(true);
      onLocationGranted({
        latitude: newLocation.latitude,
        longitude: newLocation.longitude
      });
    }
  };

  // Llamar callbacks cuando cambie el estado
  React.useEffect(() => {
    if (location && onLocationGranted && !locationGrantedCalled) {
      console.log('📍 LocationPermission: Llamando onLocationGranted por primera vez');
      setLocationGrantedCalled(true);
      onLocationGranted({
        latitude: location.latitude,
        longitude: location.longitude
      });
    }
  }, [location, onLocationGranted, locationGrantedCalled]);

  React.useEffect(() => {
    if (permission === 'denied' && onLocationDenied) {
      onLocationDenied();
    }
  }, [permission, onLocationDenied]);

  // Resetear el estado cuando se pierde la ubicación
  React.useEffect(() => {
    if (!hasLocation && locationGrantedCalled) {
      console.log('📍 LocationPermission: Reseteando estado de ubicación concedida');
      setLocationGrantedCalled(false);
    }
  }, [hasLocation, locationGrantedCalled]);

  // Si ya tenemos ubicación, mostrar información
  if (hasLocation && location) {
    return (
      <div className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              {contextTitle}
            </h3>
            <div className="mt-1 text-sm text-green-700">
              <p>{contextMessage}</p>
              <p className="text-xs mt-1">
                Precisión: ±{Math.round(location.accuracy)}m
              </p>
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => {
                console.log('🔧 Botón Corregir presionado');
                setShowLocationCorrection(true);
              }}
              className="text-green-600 hover:text-green-500 text-sm font-medium"
            >
              Corregir
            </button>
            <button
              onClick={reset}
              className="text-green-600 hover:text-green-500 text-sm font-medium"
            >
              Cambiar
            </button>
          </div>
        </div>
        
        {/* Modal de corrección - cuando YA tenemos ubicación */}
        {showLocationCorrection && (
          <LocationCorrection
            currentLocation={location}
            onLocationUpdate={handleLocationUpdate}
            onClose={() => {
              console.log('🔒 Cerrando modal desde sección con ubicación');
              setShowLocationCorrection(false);
            }}
            isOpen={showLocationCorrection}
          />
        )}
      </div>
    );
  }

  // Si hay error
  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error de ubicación
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
            <div className="mt-3">
              <div className="flex space-x-3 text-sm">
                <button
                  onClick={requestLocation}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                >
                  Reintentar
                </button>
                <button
                  onClick={() => {
                    console.log('📍 Botón Ubicación manual presionado (error)');
                    setShowLocationCorrection(true);
                  }}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  Ubicación manual
                </button>
                <button
                  onClick={reset}
                  className="text-red-600 hover:text-red-500 font-medium"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Estado inicial: solicitar ubicación
  if (permission === 'prompt' || permission === 'denied') {
    return (
      <div className={`bg-blue-50 border border-blue-200 rounded-lg p-4 ${className}`}>
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-medium text-blue-800">
              {permission === 'denied' ? 'Ubicación denegada' : 'Activar ubicación'}
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                {permission === 'denied' 
                  ? 'Para ver eventos cerca de ti, necesitas permitir el acceso a la ubicación en la configuración de tu navegador.'
                  : 'Permite el acceso a tu ubicación para ver eventos relevantes en un radio de 10 km.'
                }
              </p>
            </div>
            <div className="mt-3">
              <div className="flex space-x-3 text-sm">
                {!loading ? (
                  <>
                    <button
                      onClick={requestLocation}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      {permission === 'denied' ? 'Reintentar ubicación' : 'Permitir ubicación'}
                    </button>
                    <button
                      onClick={() => {
                        console.log('📍 Botón Ubicación manual presionado (permiso)');
                        setShowLocationCorrection(true);
                      }}
                      className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Ubicación manual
                    </button>
                  </>
                ) : (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-blue-600">Obteniendo ubicación...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Modal de corrección - cuando pedimos permiso */}
        {showLocationCorrection && (
          <LocationCorrection
            currentLocation={location}
            onLocationUpdate={handleLocationUpdate}
            onClose={() => {
              console.log('🔒 Cerrando modal desde sección permiso');
              setShowLocationCorrection(false);
            }}
            isOpen={showLocationCorrection}
          />
        )}
      </div>
    );
  }

  // Estado de carga
  if (loading) {
    return (
      <div className={`bg-blue-50 border border-blue-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center">
          <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="ml-2 text-sm text-blue-600">Obteniendo tu ubicación...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Contenido principal */}
      {renderMainContent()}
    </>
  );

  // Función para renderizar el contenido principal basado en el estado
  function renderMainContent() {
    // Si ya tenemos ubicación, mostrar información
    if (hasLocation && location) {
      return (
        <div className={`bg-green-50 border border-green-200 rounded-lg p-4 ${className}`}>
          <div className="flex items-center">
            <div className="shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                Ubicación activada
              </h3>
              <div className="mt-1 text-sm text-green-700">
                <p>Mostrando eventos en un radio de 10 km de tu ubicación</p>
                <p className="text-xs mt-1">
                  Precisión: ±{Math.round(location.accuracy)}m
                </p>
              </div>
            </div>
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => {
                  console.log('🔧 Botón Corregir presionado');
                  setShowLocationCorrection(true);
                }}
                className="text-green-600 hover:text-green-500 text-sm font-medium"
              >
                Corregir
              </button>
              <button
                onClick={reset}
                className="text-green-600 hover:text-green-500 text-sm font-medium"
              >
                Cambiar
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Si hay error
    if (error) {
      return (
        <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
          <div className="flex">
            <div className="shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Error de ubicación
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-3">
                <div className="flex space-x-3 text-sm">
                  <button
                    onClick={requestLocation}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                  >
                    Reintentar
                  </button>
                  <button
                    onClick={() => {
                      console.log('📍 Botón Ubicación manual presionado (error)');
                      setShowLocationCorrection(true);
                    }}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                  >
                    Ubicación manual
                  </button>
                  <button
                    onClick={reset}
                    className="text-red-600 hover:text-red-500 font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Estado inicial: solicitar ubicación
    if (permission === 'prompt' || permission === 'denied') {
      return (
        <div className={`bg-blue-50 border border-blue-200 rounded-lg p-4 ${className}`}>
          <div className="flex">
            <div className="shrink-0">
              <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-medium text-blue-800">
                {permission === 'denied' ? 'Ubicación denegada' : 'Activar ubicación'}
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  {permission === 'denied' 
                    ? 'Para ver eventos cerca de ti, necesitas permitir el acceso a la ubicación en la configuración de tu navegador.'
                    : 'Permite el acceso a tu ubicación para ver eventos relevantes en un radio de 10 km.'
                  }
                </p>
              </div>
              <div className="mt-3">
                <div className="flex space-x-3 text-sm">
                  {!loading ? (
                    <>
                      <button
                        onClick={requestLocation}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {permission === 'denied' ? 'Reintentar ubicación' : 'Permitir ubicación'}
                      </button>
                      <button
                        onClick={() => {
                          console.log('📍 Botón Ubicación manual presionado (permiso)');
                          setShowLocationCorrection(true);
                        }}
                        className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Ubicación manual
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-blue-600">Obteniendo ubicación...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  }
}  // Cierre de la función del componente