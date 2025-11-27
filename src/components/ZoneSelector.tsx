"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import RadiusSelector from './RadiusSelector';

// Cargar componentes de react-leaflet solo en cliente para evitar SSR
const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });
const Circle = dynamic(() => import('react-leaflet').then((mod) => mod.Circle), { ssr: false });


interface Zone {
  center: { lat: number; lng: number };
  radiusKm: number;
}

interface ZoneSelectorProps {
  initialZone?: Zone | null;
  onZoneSave: (zone: Zone) => void;
  onClose: () => void;
  isOpen: boolean;
}

// Note: Map clicks are handled by MapClickBinder below; previous MapClickHandler removed.

export default function ZoneSelector({ initialZone = null, onZoneSave, onClose, isOpen }: ZoneSelectorProps) {
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(initialZone ? initialZone.center : null);
  const [radiusKm, setRadiusKm] = useState<number>(initialZone ? initialZone.radiusKm : 5);
  const mapRef = useRef<any>(null);

  const defaultCenter: [number, number] = initialZone ? [initialZone.center.lat, initialZone.center.lng] : [19.4326, -99.1332];

  // Fix para los iconos de Leaflet (solo en cliente)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const L = require('leaflet');
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
    } catch (e) {
      // ignore in SSR or if leaflet isn't available yet
    }
  }, []);

  useEffect(() => {
    if (isOpen && mapRef.current) {
      setTimeout(() => mapRef.current?.invalidateSize(), 200);
    }
  }, [isOpen]);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setCenter({ lat, lng });
    console.log('📍 ZoneSelector: centro seleccionado', { lat, lng });
  }, []);

  const handleSave = useCallback(() => {
    if (!center) return;
    const zone: Zone = { center, radiusKm };
    onZoneSave(zone);
    onClose();
    console.log('✅ ZoneSelector: zona guardada', zone);
  }, [center, radiusKm, onZoneSave, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-1200 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden relative z-1201">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Seleccionar Zona</h2>
            <p className="text-sm text-gray-600">Haz clic en el mapa para seleccionar el centro, ajusta el radio y guarda la zona.</p>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 flex items-center gap-4">
          <div className="flex-1 text-sm text-gray-600">
            {center ? (
              <>Centro: {center.lat.toFixed(5)}, {center.lng.toFixed(5)}</>
            ) : (
              'Haz clic en el mapa para establecer el centro de la zona.'
            )}
          </div>
          <div className="flex items-center gap-2">
            <RadiusSelector currentRadius={radiusKm} onRadiusChange={setRadiusKm} className="min-w-[140px]" />
          </div>
        </div>

        <div className="leaflet-zone-container" style={{ height: '520px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            whenReady={(mapOrEvent: any) => {
              // react-leaflet may call whenReady with the map instance or an event-like object
              const mapInstance = (mapOrEvent && mapOrEvent.target) ? mapOrEvent.target : mapOrEvent;
              if (mapInstance) {
                mapRef.current = mapInstance;
                setTimeout(() => mapInstance.invalidateSize(), 100);
              }
            }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Attach click listener directly to the Leaflet map instance to avoid importing useMapEvents at module scope */}
            {isOpen && (
              <MapClickBinder mapRef={mapRef} onSelect={handleMapClick} />
            )}

            {center && (
              <>
                <Marker position={[center.lat, center.lng]} />
                <Circle
                  center={[center.lat, center.lng]}
                  radius={Math.max(0, radiusKm * 1000)}
                  pathOptions={{ color: '#2563eb', fillColor: '#60a5fa', fillOpacity: 0.12, weight: 1.5 }}
                />
              </>
            )}
          </MapContainer>
        </div>

        <div className="p-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-xs text-gray-600">
            {center ? (
              <>Zona: centro {center.lat.toFixed(4)}, {center.lng.toFixed(4)} • Radio {radiusKm} km</>
            ) : (
              'Selecciona un centro para la zona antes de guardar.'
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-1.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm">Cancelar</button>
            <button onClick={handleSave} disabled={!center} className="px-4 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm">Guardar Zona</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Small helper component that binds a click handler to the Leaflet map instance
function MapClickBinder({ mapRef, onSelect }: { mapRef: React.MutableRefObject<any>; onSelect: (lat: number, lng: number) => void }) {
  useEffect(() => {
    if (!mapRef.current) return;
    const mapInstance = mapRef.current as any;

    const handler = (e: any) => {
      try {
        const { lat, lng } = e.latlng;
        onSelect(lat, lng);
      } catch (err) {
        // ignore
      }
    };

    mapInstance.on('click', handler);
    return () => {
      try {
        mapInstance.off('click', handler);
      } catch (e) {
        // ignore
      }
    };
  }, [mapRef, onSelect]);

  return null;
}
