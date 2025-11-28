'use client';

import { useState } from 'react';

interface LocationSettingsProps {
  userLocation: { latitude: number; longitude: number; accuracy: number; timestamp: number } | null;
  locationLoading: boolean;
  locationError: string | null;
  locationPermission: 'prompt' | 'granted' | 'denied' | 'unavailable';
  manualLocation: { lat: number; lng: number } | null;
  useManualLocation: boolean;
  onManualLocationChange: (lat: number, lng: number) => void;
  onUseCurrentLocation: () => void;
  onRequestLocation: () => void;
}

export default function LocationSettings({
  userLocation,
  locationLoading,
  locationError,
  locationPermission,
  manualLocation,
  useManualLocation,
  onManualLocationChange,
  onUseCurrentLocation,
  onRequestLocation
}: LocationSettingsProps) {
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  const handleManualLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      alert('Por favor ingresa coordenadas válidas');
      return;
    }

    onManualLocationChange(lat, lng);
  };

  const getPermissionColor = () => {
    switch (locationPermission) {
      case 'granted': return 'text-green-600';
      case 'denied': return 'text-red-600';
      case 'prompt': return 'text-yellow-600';
      default: return 'text-slate-600';
    }
  };

  const getPermissionText = () => {
    switch (locationPermission) {
      case 'granted': return 'Permitido';
      case 'denied': return 'Denegado';
      case 'prompt': return 'Pendiente';
      default: return 'No disponible';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Configuración de Ubicación</h3>
          <p className="text-sm text-slate-600">Configura cómo calcular distancias a los nodos LoRa</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getPermissionColor()} bg-slate-100`}>
          {getPermissionText()}
        </div>
      </div>

      {/* Ubicación actual */}
      <div className="mb-6">
        <h4 className="font-medium text-slate-800 mb-3">Ubicación Actual</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <i className="ph ph-crosshair text-slate-600"></i>
              <div>
                <p className="font-medium text-slate-800">
                  {useManualLocation ? 'Ubicación Manual' : 'Ubicación Automática'}
                </p>
                <p className="text-sm text-slate-600">
                  {useManualLocation && manualLocation
                    ? `${manualLocation.lat.toFixed(6)}, ${manualLocation.lng.toFixed(6)}`
                    : userLocation
                    ? `${userLocation.latitude.toFixed(6)}, ${userLocation.longitude.toFixed(6)}`
                    : 'No disponible'
                  }
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              {!useManualLocation && (
                <button
                  onClick={onRequestLocation}
                  disabled={locationLoading}
                  className="px-3 py-1 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {locationLoading ? 'Obteniendo...' : 'Actualizar'}
                </button>
              )}
              <button
                onClick={onUseCurrentLocation}
                disabled={!userLocation}
                className={`px-3 py-1 text-sm rounded-lg ${
                  useManualLocation
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'bg-slate-200 text-slate-600'
                } disabled:opacity-50`}
              >
                Usar Actual
              </button>
            </div>
          </div>

          {locationError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{locationError}</p>
            </div>
          )}
        </div>
      </div>

      {/* Ubicación manual */}
      <div>
        <h4 className="font-medium text-slate-800 mb-3">Ubicación Manual</h4>
        <form onSubmit={handleManualLocationSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Latitud
              </label>
              <input
                type="number"
                step="0.000001"
                min="-90"
                max="90"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="19.4326"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Longitud
              </label>
              <input
                type="number"
                step="0.000001"
                min="-180"
                max="180"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                placeholder="-99.1332"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            <i className="ph ph-map-pin mr-2"></i>
            Establecer Ubicación Manual
          </button>
        </form>

        {useManualLocation && manualLocation && (
          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-700">
              ✓ Usando ubicación manual: {manualLocation.lat.toFixed(6)}, {manualLocation.lng.toFixed(6)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}