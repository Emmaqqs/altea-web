'use client';

import { useEffect, useRef, useState } from 'react';
import { voteReport, getReportVotes } from '@/services/reportService';
import { useAuth } from '@/components/AuthContext';
import dynamic from 'next/dynamic';
import { useMapEvents } from '@/hooks/useData';
import { useCurrentLocation } from '@/hooks/useGeolocation';
import { MapEvent } from '@/types';
import LocationPermission from './LocationPermission';
import RadiusSelector from './RadiusSelector';

// Importación dinámica de Leaflet para evitar problemas de SSR
const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((mod) => mod.Popup), { ssr: false });
const Circle = dynamic(() => import('react-leaflet').then((mod) => mod.Circle), { ssr: false });

interface MapViewProps {
  height?: string;
  showLegend?: boolean;
}

export default function MapView({ height = '500px', showLegend = true }: MapViewProps) {
  const mapRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([19.4326, -99.1332]); // Default CDMX
  const [mapZoom, setMapZoom] = useState(13);
  const [searchRadius, setSearchRadius] = useState(10); // Radio en kilómetros
  
  // Hook de geolocalización
  const { location: geoLocation, hasLocation } = useCurrentLocation();
  
  // Hook de eventos del mapa (ahora con ubicación del usuario y radio dinámico)
  const { allEvents, alerts, reports, helpOffers, helpRequests, loading, error, lastFetch, refetch } = useMapEvents(
    undefined, // filters por ahora
    userLocation || undefined,
    searchRadius
  );

  // Actualizar ubicación del usuario cuando se obtiene
  useEffect(() => {
    if (geoLocation) {
      const newLocation = { lat: geoLocation.latitude, lng: geoLocation.longitude };
      console.log('🎯 MapView: Actualizando ubicación desde geoLocation:', newLocation);
      setUserLocation(newLocation);
      setMapCenter([geoLocation.latitude, geoLocation.longitude]);
      setMapZoom(14); // Zoom más cercano cuando tenemos ubicación
    }
  }, [geoLocation]);

  // Debug: Logging cuando userLocation cambia
  useEffect(() => {
    if (userLocation) {
      console.log('🔵 MapView: userLocation actualizado para círculo:', {
        lat: userLocation.lat,
        lng: userLocation.lng,
        radius: searchRadius,
        isValidLat: !isNaN(userLocation.lat),
        isValidLng: !isNaN(userLocation.lng),
        centerArray: [userLocation.lat, userLocation.lng],
        radiusMeters: searchRadius * 1000
      });
    }
  }, [userLocation, searchRadius]);

  // Función para manejar cuando se concede ubicación
  const handleLocationGranted = (location: { latitude: number; longitude: number }) => {
    const newLocation = { lat: location.latitude, lng: location.longitude };
    console.log('📍 MapView: Ubicación concedida manualmente:', newLocation);
    setUserLocation(newLocation);
    setMapCenter([location.latitude, location.longitude]);
    setMapZoom(14);
  };

  // Función para centrar mapa en ubicación del usuario
  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      const mapInstance = mapRef.current;
      if (mapInstance && typeof mapInstance.setView === 'function') {
        mapInstance.setView([userLocation.lat, userLocation.lng], 15);
      }
    }
  };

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

  // Icono para la ubicación del usuario
  const createUserLocationIcon = () => {
    if (typeof window === 'undefined') return null;
    
    const L = require('leaflet');
    
    return L.divIcon({
      className: 'user-location-pin',
      html: `<div class="relative flex h-8 w-8 justify-center items-center">
                <div class="relative inline-flex rounded-full h-6 w-6 bg-blue-600 border-4 border-white shadow-lg items-center justify-center">
                  <svg class="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
                  </svg>
                </div>
             </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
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
  const auth = useAuth();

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
        // Do not build an HTML-only string for reports; we'll handle them with React content in the Popup below
        const r = event as any;
        specificInfo = `
          <div class="mt-2 p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
            <div class="text-xs">
              <strong>Categoría:</strong> ${r.category}<br>
              <strong>Prioridad:</strong> ${r.priority}<br>
              <strong>Verificaciones:</strong> ${r.verificationCount}<br>
              ${r.reportedBy ? `<strong>Reportado por:</strong> ${r.reportedBy}` : ''}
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
    <div className="space-y-4 map-view-root">
      {/* Componente de permisos de ubicación - siempre visible para permitir cambios */}
      <LocationPermission 
        onLocationGranted={handleLocationGranted}
        onLocationDenied={() => {
          // Mantener vista general de CDMX
          setMapCenter([19.4326, -99.1332]);
          setMapZoom(11);
        }}
      />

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
              {userLocation && (
                <div className="flex items-center">
                  <span className="block w-3 h-3 rounded-full bg-blue-600 mr-2"></span> 
                  <RadiusSelector
                    currentRadius={searchRadius}
                    onRadiusChange={setSearchRadius}
                    disabled={loading}
                    className="min-w-[120px]"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {userLocation && (
                <button
                  onClick={centerOnUser}
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors flex items-center"
                  title="Centrar en mi ubicación"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  Mi ubicación
                </button>
              )}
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
                title="Actualizar datos"
              >
                🔄
              </button>
            </div>
          </div>
        )}
        
        <div className="w-full rounded-2xl overflow-hidden" style={{ height }}>
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: '100%', width: '100%' }}
            className="map-view-map"
            ref={(map) => {
              mapRef.current = map;
              if (map) {
                setTimeout(() => {
                  map.invalidateSize();
                }, 100);
              }
            }}
          >
            <TileLayer
              attribution='&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Marcador de ubicación del usuario */}
            {userLocation && !isNaN(userLocation.lat) && !isNaN(userLocation.lng) && (
              <>
                <Circle
                  center={[userLocation.lat, userLocation.lng]}
                  radius={searchRadius * 1000}
                  pathOptions={{
                    color: '#2563eb',
                    fillColor: '#60a5fa',
                    fillOpacity: 0.15,
                    weight: 1.5,
                  }}
                />
                <Marker 
                  position={[userLocation.lat, userLocation.lng]}
                  icon={createUserLocationIcon()}
                  key={`user-marker-${userLocation.lat}-${userLocation.lng}`}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong>Tu ubicación</strong>
                      <br />
                      Mostrando eventos en un radio de {searchRadius} km
                      <br />
                      <small>Lat: {userLocation.lat.toFixed(6)}, Lng: {userLocation.lng.toFixed(6)}</small>
                    </div>
                  </Popup>
                </Marker>
              </>
            )}
            
            {/* Eventos del mapa */}
            {allEvents.map((event) => (
              <Marker 
                key={event.id}
                position={event.position}
                icon={createIcon(event)}
              >
                <Popup>
                  {event.type === 'report' ? (
                    <ReportPopupContent event={event} auth={auth} onVote={async () => {
                      // Only refresh the data after the vote; actual vote call performed inside the popup
                      refetch();
                    }} />
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: createPopupContent(event) }} />
                  )}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        
        {/* Footer con última actualización */}
        {lastFetch && (
          <div className="px-4 py-2 text-xs text-gray-500 text-center">
            Última actualización: {lastFetch.toLocaleTimeString()}
            {userLocation && ` • ${allEvents.length} eventos en tu área`}
          </div>
        )}
      </div>
    </div>
  );
}

function ReportPopupContent({ event, auth, onVote }: { event: MapEvent; auth: any; onVote: (vote: 'confirm' | 'reject') => void }) {
  const evt = event as any;
  const [voteInfo, setVoteInfo] = useState<{ score: number; status: string; votes: Array<{ voterId: string; role: string; vote: string }> } | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadVotes() {
      try {
        const res: any = await getReportVotes(evt.id);
        if (mounted && res.success && res.data) {
          setVoteInfo(res.data);
          if (auth?.user) {
            const already = res.data.votes?.some((v: any) => v.voterId === auth.user.id);
            setHasVoted(!!already);
          }
        }
      } catch (error) {
        // ignore
      }
    }
    loadVotes();
    return () => { mounted = false; };
  }, [evt.id, auth?.user]);

  const handleVote = async (vote: 'confirm' | 'reject') => {
    if (!auth?.user) {
      alert('Necesitas iniciar sesión para votar');
      return;
    }
    if (hasVoted) {
      alert('Ya has votado en este reporte');
      return;
    }
    setIsVoting(true);
    const voterId = auth.user.id;
    const voterRole = auth.user.role || 'citizen';
    try {
      const res: any = await voteReport(evt.id, voterId, voterRole, vote);
      if (res.success) {
        // Update local vote info and disable subsequent voting
        setVoteInfo(res.data);
        setHasVoted(true);
        onVote(vote);
      } else {
        alert(res.message || 'Error al votar');
      }
    } catch (err) {
      alert('Error al votar');
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="text-sm max-w-64">
      <div className="flex items-center gap-2 mb-2">
        <strong>{evt.title}</strong>
        <span className={`px-2 py-1 text-xs rounded-full ${evt.status === 'active' ? 'bg-green-100 text-green-800' : evt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{evt.status}</span>
      </div>
      <p className="text-gray-600 mb-2">{evt.description}</p>
      <div className="mb-2 text-xs text-gray-500">
        <strong>Categoría:</strong> {evt.category}<br />
        <strong>Prioridad:</strong> {evt.priority}<br />
        <strong>Verificaciones:</strong> {evt.verificationCount}
      </div>

      {/* Vote Score and status */}
      {voteInfo && (
        <div className="mb-2 p-2 bg-gray-50 rounded border border-gray-200 text-xs">
          <div className="flex items-center justify-between">
            <div>Score: <strong>{voteInfo.score}</strong></div>
            <div>Status: <strong>{voteInfo.status}</strong></div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => handleVote('confirm')}
          disabled={isVoting || hasVoted}
          className="flex-1 bg-green-600 text-white text-xs py-1 rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          Confirmar
        </button>
        <button
          onClick={() => handleVote('reject')}
          disabled={isVoting || hasVoted}
          className="flex-1 bg-red-600 text-white text-xs py-1 rounded-md hover:bg-red-700 disabled:opacity-50"
        >
          Rechazar
        </button>
      </div>
    </div>
  );
}