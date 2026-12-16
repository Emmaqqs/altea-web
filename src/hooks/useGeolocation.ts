'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { getLocationByIP, ipLocationToUserLocation } from '@/services/ipLocation';

interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface GeolocationState {
  location: UserLocation | null;
  loading: boolean;
  error: string | null;
  permission: 'prompt' | 'granted' | 'denied' | 'unavailable';
}

export interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watchPosition?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

export function useGeolocation(options: GeolocationOptions = {}) {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    loading: false,
    error: null,
    permission: 'prompt'
  });

  const {
    enableHighAccuracy = true, // Cambiado a true por defecto para mayor precisión
    timeout = 30000, // Aumentado a 30 segundos para Edge
    maximumAge = 60000, // Reducido a 1 minuto para ubicaciones más frescas
    watchPosition = false,
    retryAttempts = 3,
    retryDelay = 2000
  } = options;

  // Verificar si geolocalización está disponible
  const isGeolocationAvailable = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  // Detectar navegador para ajustar configuraciones
  const getBrowserInfo = () => {
    if (typeof navigator === 'undefined') return { name: 'unknown', isEdge: false, isChrome: false };
    
    const userAgent = navigator.userAgent;
    const isEdge = /Edge|Edg/.test(userAgent);
    const isChrome = /Chrome/.test(userAgent) && !/Edge|Edg/.test(userAgent);
    
    return {
      name: isEdge ? 'edge' : isChrome ? 'chrome' : 'other',
      isEdge,
      isChrome,
      userAgent
    };
  };

  const browserInfo = getBrowserInfo();

  // Función para verificar permisos
  const checkPermission = useCallback(async () => {
    if (!isGeolocationAvailable) {
      setState(prev => ({ ...prev, permission: 'unavailable' }));
      return 'unavailable';
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setState(prev => ({ ...prev, permission: result.state }));
      return result.state;
    } catch (error) {
      // Fallback para navegadores que no soportan permissions API
      setState(prev => ({ ...prev, permission: 'prompt' }));
      return 'prompt';
    }
  }, [isGeolocationAvailable]);

  // Función para obtener posición con reintentos
  const getCurrentPosition = useCallback(async (attemptNumber: number = 1): Promise<UserLocation> => {
    if (!isGeolocationAvailable) {
      setState(prev => ({
        ...prev,
        error: `Geolocalización no disponible en ${browserInfo.name}`,
        permission: 'unavailable'
      }));
      return Promise.reject('Geolocation unavailable');
    }

    setState(prev => ({ 
      ...prev, 
      loading: true, 
      error: null,
      ...(attemptNumber === 1 && { location: null }) // Solo limpiar ubicación en el primer intento
    }));

    // Configuraciones específicas por navegador
    const getPositionOptions = {
      enableHighAccuracy: enableHighAccuracy,
      timeout: browserInfo.isEdge ? timeout * 1.5 : timeout, // Más tiempo para Edge
      maximumAge: maximumAge
    };

    return new Promise<UserLocation>((resolve, reject) => {
      const successHandler = (position: GeolocationPosition) => {
        const location: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };

        console.log(`🎯 Ubicación obtenida (intento ${attemptNumber}):`, {
          lat: location.latitude,
          lng: location.longitude,
          accuracy: Math.round(location.accuracy),
          browser: browserInfo.name
        });

        // Verificar si la precisión es aceptable
        if (location.accuracy > 5000 && attemptNumber < retryAttempts) {
          console.warn(`⚠️ Precisión baja (${Math.round(location.accuracy)}m), reintentando...`);
          
          setTimeout(() => {
            getCurrentPosition(attemptNumber + 1)
              .then(resolve)
              .catch(reject);
          }, retryDelay);
          return;
        }

        setState(prev => ({
          ...prev,
          location,
          loading: false,
          error: null,
          permission: 'granted'
        }));

        resolve(location);
      };

      const errorHandler = (error: GeolocationPositionError) => {
        let errorMessage = 'Error al obtener ubicación';
        let shouldRetry = false;
        
        try {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Permiso de ubicación denegado. Activa la ubicación en tu navegador.';
              setState(prev => ({ ...prev, permission: 'denied' }));
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = `Ubicación no disponible en ${browserInfo.name}`;
              shouldRetry = attemptNumber < retryAttempts;
              break;
            case error.TIMEOUT:
              errorMessage = `Tiempo de espera agotado (${timeout/1000}s)`;
              shouldRetry = attemptNumber < retryAttempts;
              break;
            default:
              errorMessage = `Error desconocido en ${browserInfo.name}`;
              shouldRetry = attemptNumber < retryAttempts;
              break;
          }

          // Usar console.warn en lugar de console.error para evitar el problema con Next.js devtools
          console.warn(`⚠️ Error geolocalización (intento ${attemptNumber}):`, {
            message: error?.message || 'Sin mensaje',
            code: error?.code || 'Sin código',
            browser: browserInfo?.name || 'desconocido',
            willRetry: shouldRetry
          });

        } catch (logError) {
          console.warn('Error al procesar error de geolocalización');
        }

        if (shouldRetry) {
          console.log(`🔄 Reintentando en ${retryDelay/1000}s... (${attemptNumber}/${retryAttempts})`);
          
          setTimeout(() => {
            getCurrentPosition(attemptNumber + 1)
              .then(resolve)
              .catch(reject);
          }, retryDelay);
          return;
        }

        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));

        reject(new Error(errorMessage));
      };

      try {
        navigator.geolocation.getCurrentPosition(
          successHandler,
          errorHandler,
          getPositionOptions
        );
      } catch (err) {
        console.warn('⚠️ Error al llamar getCurrentPosition:', {
          message: err instanceof Error ? err.message : 'Error desconocido',
          browser: browserInfo?.name || 'desconocido'
        });
        errorHandler({
          code: 2,
          message: err instanceof Error ? err.message : 'Error al acceder a la API de geolocalización',
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3
        } as GeolocationPositionError);
      }
    });
  }, [isGeolocationAvailable, enableHighAccuracy, timeout, maximumAge, browserInfo, retryAttempts, retryDelay]);

  // Nueva función para obtener ubicación con fallback a IP
  const getLocationWithFallback = useCallback(async (): Promise<UserLocation> => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // Intentar primero con GPS
      console.log('🎯 Intentando obtener ubicación por GPS...');
      const gpsLocation = await getCurrentPosition(1);
      
      console.log('✅ Ubicación obtenida por GPS exitosamente');
      return gpsLocation;
      
    } catch (gpsError) {
      console.log('🔄 GPS falló, intentando con IP geolocation...');
      
      try {
        setState(prev => ({ 
          ...prev, 
          error: 'GPS no disponible, obteniendo ubicación aproximada...' 
        }));
        
        const ipLocation = await getLocationByIP();
        const userLocation = ipLocationToUserLocation(ipLocation);
        
        setState(prev => ({
          ...prev,
          location: userLocation,
          loading: false,
          error: `Ubicación aproximada por IP${ipLocation.city ? ` (${ipLocation.city})` : ''} - Precisión: ~${Math.round(userLocation.accuracy/1000)}km`
        }));
        
        console.log('✅ Ubicación obtenida por IP:', {
          city: ipLocation.city,
          accuracy: `~${Math.round(userLocation.accuracy/1000)}km`
        });
        
        return userLocation;
        
      } catch (ipError) {
        const errorMessage = 'No se pudo obtener ubicación';
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
        
        console.warn('⚠️ Todas las opciones de geolocation fallaron:', ipError);
        throw new Error(errorMessage);
      }
    }
  }, [getCurrentPosition]);

  // Función para observar cambios de posición
  const watchUserPosition = useCallback(() => {
    if (!isGeolocationAvailable) return null;

    setState(prev => ({ ...prev, loading: true, error: null }));

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };

        setState(prev => ({
          ...prev,
          location,
          loading: false,
          error: null,
          permission: 'granted'
        }));
      },
      (error) => {
        let errorMessage = 'Error al monitorear ubicación';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permiso de ubicación denegado';
            setState(prev => ({ ...prev, permission: 'denied' }));
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Información de ubicación no disponible';
            break;
          case error.TIMEOUT:
            errorMessage = 'Tiempo de espera agotado';
            break;
        }

        console.warn('❌ Error en watch position:', {
          message: error?.message || 'Sin mensaje',
          code: error?.code || 'Sin código',
          errorType: errorMessage
        });

        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge
      }
    );

    return watchId;
  }, [isGeolocationAvailable, enableHighAccuracy, timeout, maximumAge]);

  // Función para limpiar watch
  const clearWatch = useCallback((watchId: number) => {
    if (isGeolocationAvailable && watchId) {
      navigator.geolocation.clearWatch(watchId);
    }
  }, [isGeolocationAvailable]);

  // Función para solicitar permisos explícitamente
  const requestLocation = useCallback(async () => {
    try {
      await getCurrentPosition();
    } catch (error) {
      console.warn('⚠️ Error requesting location:', error);
    }
  }, [getCurrentPosition]);

  // Función para resetear estado
  const reset = useCallback(() => {
    setState({
      location: null,
      loading: false,
      error: null,
      permission: 'prompt'
    });
  }, []);

  // Función para actualizar ubicación manualmente
  const setManualLocation = useCallback((location: UserLocation) => {
    setState(prev => ({
      ...prev,
      location,
      loading: false,
      error: null,
      permission: 'granted'
    }));
  }, []);

  // Verificar permisos al montar
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  // Auto-obtener ubicación si watchPosition está habilitado
  useEffect(() => {
    if (watchPosition && state.permission === 'granted') {
      const watchId = watchUserPosition();
      return () => {
        if (watchId) {
          clearWatch(watchId);
        }
      };
    }
  }, [watchPosition, state.permission, watchUserPosition, clearWatch]);

  return {
    ...state,
    isGeolocationAvailable,
    getCurrentPosition,
    getLocationWithFallback,
    setManualLocation,
    requestLocation,
    watchUserPosition,
    clearWatch,
    checkPermission,
    reset
  };
}

// Hook simplificado para obtener ubicación una vez con fallback
export function useCurrentLocation() {
  const {
    location,
    loading,
    error,
    permission,
    getLocationWithFallback,
    setManualLocation,
    reset
  } = useGeolocation({
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 300000 // 5 minutos
  });

  const requestLocationWithFallback = useCallback(async () => {
    try {
      await getLocationWithFallback();
    } catch (error) {
      console.warn('⚠️ Error requesting location with fallback:', error);
    }
  }, [getLocationWithFallback]);

  // Calcular hasLocation de manera reactiva
  const hasLocation = useMemo(() => !!location, [location]);

  return {
    location,
    loading,
    error,
    permission,
    requestLocation: requestLocationWithFallback,
    setManualLocation,
    reset,
    hasLocation
  };
}