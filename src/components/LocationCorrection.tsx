'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix para los iconos de Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

interface LocationCorrectionProps {
  currentLocation: UserLocation | null;
  onLocationUpdate: (location: UserLocation) => void;
  onClose: () => void;
  isOpen: boolean;
}

// Componente para manejar clicks en el mapa
function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

export default function LocationCorrection({ 
  currentLocation, 
  onLocationUpdate, 
  onClose, 
  isOpen 
}: LocationCorrectionProps) {
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(
    currentLocation ? { lat: currentLocation.latitude, lng: currentLocation.longitude } : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const mapRef = useRef<any>(null); // Referencia al componente MapContainer

  // Centrar mapa en ubicación actual o CDMX por defecto
  const defaultCenter = currentLocation 
    ? [currentLocation.latitude, currentLocation.longitude] as [number, number]
    : [19.4326, -99.1332] as [number, number]; // Ciudad de México

  // Efecto para invalidar el tamaño del mapa cuando se abre el modal
  useEffect(() => {
    if (isOpen && mapRef.current) {
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
    }
  }, [isOpen]);

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setSelectedLocation({ lat, lng });
    console.log(`📍 Ubicación seleccionada manualmente: ${lat}, ${lng}`);
  }, []);

  // Buscar ubicación por nombre
  const searchLocation = useCallback(async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      // Usar API de Nominatim (OpenStreetMap) para búsqueda
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&bounded=1&viewbox=-99.3,-98.8,19.0,19.8`
      );
      
      if (!response.ok) throw new Error('Error en búsqueda');
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        
        setSelectedLocation({ lat, lng });
        
        // Centrar mapa en resultado
        if (mapRef.current) {
          const mapInstance = mapRef.current;
          if (mapInstance && typeof mapInstance.setView === 'function') {
            mapInstance.setView([lat, lng], 15);
          }
        }
        
        console.log(`🔍 Ubicación encontrada: ${result.display_name}`);
      } else {
        alert('No se encontró la ubicación. Intenta con un nombre más específico.');
      }
    } catch (error) {
      console.error('Error buscando ubicación:', error);
      alert('Error al buscar ubicación. Intenta de nuevo.');
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSaveLocation = useCallback(() => {
    if (selectedLocation) {
      const correctedLocation: UserLocation = {
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        accuracy: 50, // Ubicación manual tiene buena precisión
        timestamp: Date.now()
      };
      
      onLocationUpdate(correctedLocation);
      onClose();
      
      console.log('✅ Ubicación manual guardada:', selectedLocation);
    }
  }, [selectedLocation, onLocationUpdate, onClose]);

  if (!isOpen) return null;

  console.log('🗺️ LocationCorrection renderizado:', { isOpen, currentLocation });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1200] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden relative z-[1201]">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Corregir Ubicación
              </h2>
              <p className="text-sm text-gray-600">
                Haz clic en el mapa para seleccionar tu ubicación exacta
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Búsqueda */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchLocation(searchQuery)}
                placeholder="Buscar dirección o lugar..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-colors text-sm"
                disabled={isSearching}
              />
            </div>
            <button
              onClick={() => searchLocation(searchQuery)}
              disabled={isSearching || !searchQuery.trim()}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 text-sm"
            >
              {isSearching ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Buscar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mapa */}
        <div className="leaflet-correction-container" style={{ height: '550px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            ref={(map) => {
              if (map) {
                mapRef.current = map;
                // Forzar invalidación del tamaño después del render
                setTimeout(() => {
                  map.invalidateSize();
                }, 100);
              }
            }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MapClickHandler onLocationSelect={handleLocationSelect} />
            
            {/* Marcador de ubicación actual */}
            {currentLocation && (
              <Marker 
                position={[currentLocation.latitude, currentLocation.longitude]}
                opacity={0.7}
              />
            )}
            
            {/* Marcador de ubicación seleccionada */}
            {selectedLocation && (
              <Marker 
                position={[selectedLocation.lat, selectedLocation.lng]}
              />
            )}
          </MapContainer>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-xs text-gray-600">
            {selectedLocation ? (
              <>
                Ubicación: {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
              </>
            ) : (
              'Haz clic en el mapa para seleccionar'
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveLocation}
              disabled={!selectedLocation}
              className="px-4 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
            >
              Guardar Ubicación
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}