'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useMapEvents } from '@/hooks/useData';
import { MapEvent } from '@/types';

// Importación dinámica de Leaflet para evitar problemas de SSR
const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((mod) => mod.Popup), { ssr: false });

interface MapViewProps {
  height?: string;
  showLegend?: boolean;
}

export default function MapView({ height = '500px', showLegend = true }: MapViewProps) {
  const mapRef = useRef<any>(null);
  const { allEvents, alerts, reports, helpOffers, helpRequests, loading, error, lastFetch, refetch } = useMapEvents();

  // Custom icon creation function
  const createIcon = (event: MapEvent) => {
    if (typeof window === 'undefined') return null;
    
    const L = require('leaflet');
    
    // Colores por tipo y severidad/prioridad
    let iconColor = 'bg-gray-500';
    let shouldPulse = false;

    switch (event.type) {
      case 'alert':
        const alert = event as any;
        shouldPulse = alert.severity === 'critical';
        switch (alert.severity) {
          case 'critical':
            iconColor = 'bg-red-600';
            break;
          case 'high':
            iconColor = 'bg-red-500';
            break;
          case 'medium':
            iconColor = 'bg-orange-500';
            break;
          default:
            iconColor = 'bg-yellow-500';
        }
        break;
      case 'report':
        const report = event as any;
        switch (report.priority) {
          case 'urgent':
            iconColor = 'bg-red-400';
            break;
          case 'high':
            iconColor = 'bg-orange-400';
            break;
          case 'medium':
            iconColor = 'bg-yellow-400';
            break;
          default:
            iconColor = 'bg-yellow-300';
        }
        break;
      case 'help':
        const help = event as any;
        if (help.urgency === 'emergency') {
          iconColor = 'bg-purple-600';
          shouldPulse = true;
        } else {
          iconColor = help.helpType === 'offer' ? 'bg-blue-500' : 'bg-blue-600';
        }
        break;
    }

    const pulseAnimation = shouldPulse ? 
      '<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>' : 
      '';

    return L.divIcon({
      className: 'custom-pin',
      html: `<div class="relative flex h-6 w-6 justify-center items-center">
                ${pulseAnimation}
                <span class="relative inline-flex rounded-full h-4 w-4 ${iconColor} border-2 border-white shadow-sm"></span>
             </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  // Formatear timestamp para mostrar
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Hace unos segundos';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffMins < 1440) return `Hace ${Math.floor(diffMins / 60)} horas`;
    return date.toLocaleDateString();
  };

  // Crear contenido del popup
  const createPopupContent = (event: MapEvent) => {
    const baseInfo = `
      <div class="text-sm max-w-64">
        <div class="flex items-center gap-2 mb-2">
          <strong>${event.title}</strong>
          <span class="px-2 py-1 text-xs rounded-full ${
            event.status === 'active' ? 'bg-green-100 text-green-800' :
            event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            'bg-gray-100 text-gray-800'
          }">${event.status}</span>
        </div>
        <p class="text-gray-600 mb-2">${event.description}</p>
        <div class="text-xs text-gray-500">
          ${formatTimestamp(event.timestamp)}
        </div>
    `;

    let specificInfo = '';

    switch (event.type) {
      case 'alert':
        const alert = event as any;
        specificInfo = `
          <div class="mt-2 p-2 bg-red-50 rounded border-l-4 border-red-400">
            <div class="text-xs">
              <strong>Sensor:</strong> ${alert.sensorId}<br>
              <strong>Lectura:</strong> ${alert.currentReading} ${alert.unit}<br>
              <strong>Umbral:</strong> ${alert.threshold} ${alert.unit}<br>
              <strong>Severidad:</strong> ${alert.severity}
            </div>
          </div>
        `;
        break;
      case 'report':
        const report = event as any;
        specificInfo = `
          <div class="mt-2 p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
            <div class="text-xs">
              <strong>Categoría:</strong> ${report.category}<br>
              <strong>Prioridad:</strong> ${report.priority}<br>
              <strong>Verificaciones:</strong> ${report.verificationCount}<br>
              ${report.reportedBy ? `<strong>Reportado por:</strong> ${report.reportedBy}` : ''}
            </div>
          </div>
        `;
        break;
      case 'help':
        const help = event as any;
        specificInfo = `
          <div class="mt-2 p-2 bg-blue-50 rounded border-l-4 border-blue-400">
            <div class="text-xs">
              <strong>Tipo:</strong> ${help.helpType === 'offer' ? 'Ofrece' : 'Necesita'}<br>
              <strong>Categoría:</strong> ${help.category}<br>
              <strong>Urgencia:</strong> ${help.urgency}<br>
              ${help.contactInfo ? `<strong>Contacto:</strong> ${help.contactInfo}` : ''}
            </div>
          </div>
        `;
        break;
    }

    return baseInfo + specificInfo + '</div>';
  };

  useEffect(() => {
    // Fix for Leaflet icons in Next.js
    if (typeof window !== 'undefined') {
      const L = require('leaflet');
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
    }
  }, []);

  if (error) {
    return (
      <div className="bg-white p-2 rounded-3xl shadow-xl border border-slate-200">
        <div className="w-full rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center" style={{ height }}>
          <div className="text-center p-6">
            <div className="text-red-600 mb-2">
              <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-red-800 mb-2">Error de Conexión</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={refetch}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-2 rounded-3xl shadow-xl border border-slate-200">
      {/* Header con información de carga */}
      {showLegend && (
        <div className="flex justify-between items-center p-4 pb-2">
          <div className="flex space-x-4 text-sm font-medium">
            <div className="flex items-center">
              <span className="block w-3 h-3 rounded-full bg-red-500 mr-2 animate-pulse-alert"></span> 
              Alertas ({alerts.length})
            </div>
            <div className="flex items-center">
              <span className="block w-3 h-3 rounded-full bg-yellow-400 mr-2"></span> 
              Reportes ({reports.length})
            </div>
            <div className="flex items-center">
              <span className="block w-3 h-3 rounded-full bg-blue-500 mr-2"></span> 
              Ayuda ({helpOffers.length + helpRequests.length})
            </div>
          </div>
          <div className="flex items-center gap-2">
            {loading && (
              <div className="flex items-center text-sm text-gray-500">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path>
                </svg>
                Actualizando...
              </div>
            )}
            <button 
              onClick={refetch}
              disabled={loading}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
            >
              🔄
            </button>
          </div>
        </div>
      )}
      
      <div className="w-full rounded-2xl overflow-hidden" style={{ height }}>
        <MapContainer
          center={[19.4326, -99.1332]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {allEvents.map((event) => (
            <Marker 
              key={event.id}
              position={event.position}
              icon={createIcon(event)}
            >
              <Popup>
                <div dangerouslySetInnerHTML={{ __html: createPopupContent(event) }} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {/* Footer con última actualización */}
      {lastFetch && (
        <div className="px-4 py-2 text-xs text-gray-500 text-center">
          Última actualización: {lastFetch.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}