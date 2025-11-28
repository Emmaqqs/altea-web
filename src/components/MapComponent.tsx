'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { LoRaNodeWithDistance } from '@/types';
import 'leaflet/dist/leaflet.css';

// Fix para los iconos de Leaflet
let L: any = null;
if (typeof window !== 'undefined') {
  try {
    L = require('leaflet');
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  } catch (error) {
    console.warn('Error loading Leaflet:', error);
  }
}

interface MapComponentProps {
  nodes: LoRaNodeWithDistance[];
  height?: string;
  onNodeSelect?: (node: LoRaNodeWithDistance) => void;
  selectedNodeId?: string;
  userLocation?: { lat: number; lng: number } | null;
  radius?: number;
  showRadius?: boolean;
  onToggleRadius?: () => void;
}

export default function MapComponent({
  nodes,
  height = '400px',
  onNodeSelect,
  selectedNodeId,
  userLocation,
  radius = 10,
  showRadius = false,
  onToggleRadius
}: MapComponentProps) {
  const mapRef = useRef<any>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([19.4326, -99.1332]); // Default CDMX
  const [mapZoom, setMapZoom] = useState(12);

  // Debug: Logging cuando userLocation cambia
  useEffect(() => {
    if (userLocation) {
      console.log('🔵 MapComponent: Ubicación actualizada:', {
        lat: userLocation.lat,
        lng: userLocation.lng,
        hasLocation: !!userLocation
      });
    }
  }, [userLocation]);

  // Sincronizar el estado del mapa con los cálculos solo cuando cambian los nodos
  useEffect(() => {
    if (nodes && nodes.length > 0) {
      const avgLat = nodes.reduce((sum, node) => sum + node.position[0], 0) / nodes.length;
      const avgLng = nodes.reduce((sum, node) => sum + node.position[1], 0) / nodes.length;
      const newCenter: [number, number] = [avgLat, avgLng];
      const newZoom = nodes.length === 1 ? 15 : 12;

      // Solo actualizar si los valores son diferentes
      setMapCenter(prev => prev[0] !== newCenter[0] || prev[1] !== newCenter[1] ? newCenter : prev);
      setMapZoom(prev => prev !== newZoom ? newZoom : prev);
    }
  }, [nodes]);

  // Calcular centro del mapa basado en ubicación del usuario usando useMemo
  const userLocationCenter = useMemo(() => {
    return userLocation ? [userLocation.lat, userLocation.lng] as [number, number] : null;
  }, [userLocation]);

  // Actualizar mapa cuando cambia la ubicación del usuario
  useEffect(() => {
    if (userLocation && mapRef.current) {
      console.log('🎯 MapComponent: Actualizando mapa con ubicación del usuario:', userLocation);
      const map = mapRef.current;
      map.setView([userLocation.lat, userLocation.lng], 14, { animate: true });
      // No llamar setMapCenter aquí para evitar re-renders en cascada
    }
  }, [userLocation]);

  // Centrar mapa en nodo seleccionado
  useEffect(() => {
    if (selectedNodeId && mapRef.current) {
      const selectedNode = nodes.find(node => node.id === selectedNodeId);
      if (selectedNode) {
        const map = mapRef.current;
        const [lat, lng] = selectedNode.position;
        map.setView([lat, lng], 15, { animate: true });
      }
    }
  }, [selectedNodeId, nodes]);

  // Función para centrar mapa en un nodo específico
  const centerOnNode = (node: LoRaNodeWithDistance) => {
    if (mapRef.current) {
      const map = mapRef.current;
      const [lat, lng] = node.position;
      map.setView([lat, lng], 15, { animate: true });
    }
  };

  // Función para centrar mapa en todos los nodos
  const centerOnAllNodes = () => {
    if (nodes.length > 0 && mapRef.current) {
      const avgLat = nodes.reduce((sum, node) => sum + node.position[0], 0) / nodes.length;
      const avgLng = nodes.reduce((sum, node) => sum + node.position[1], 0) / nodes.length;
      mapRef.current.setView([avgLat, avgLng], 12, { animate: true });
    }
  };

  // Función para centrar mapa en la ubicación del usuario
  const centerOnUserLocation = () => {
    if (userLocation && mapRef.current) {
      const map = mapRef.current;
      map.setView([userLocation.lat, userLocation.lng], 15, { animate: true });
    }
  };

  // Crear icono para la ubicación del usuario
  const createUserLocationIcon = () => {
    if (!L) return null;

    return L.divIcon({
      html: `
        <div style="
          width: 24px;
          height: 24px;
          background-color: #3B82F6;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        ">
          <div style="
            width: 8px;
            height: 8px;
            background-color: white;
            border-radius: 50%;
          "></div>
          <div style="
            position: absolute;
            top: -2px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-bottom: 8px solid #3B82F6;
          "></div>
        </div>
      `,
      className: 'user-location-icon',
      iconSize: [24, 32],
      iconAnchor: [12, 32],
    });
  };

  const createNodeIcon = (status: LoRaNodeWithDistance['status'], isSelected: boolean = false) => {
    if (!L) return null;

    const getColor = (status: LoRaNodeWithDistance['status']) => {
      switch (status) {
        case 'online': return '#10B981'; // green
        case 'offline': return '#EF4444'; // red
        case 'maintenance': return '#F59E0B'; // yellow
        default: return '#6B7280'; // gray
      }
    };

    const color = getColor(status);
    const size = isSelected ? 32 : 24;

    return L.divIcon({
      html: `
        <div style="
          width: ${size}px;
          height: ${size}px;
          background-color: ${color};
          border: ${isSelected ? '4px solid #6366F1' : '3px solid white'};
          border-radius: 50%;
          box-shadow: ${isSelected ? '0 0 0 3px rgba(99, 102, 241, 0.3), 0 4px 12px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.3)'};
          display: flex;
          align-items: center;
          justify-content: center;
          ${isSelected ? 'transform: scale(1.3); animation: pulse 2s infinite;' : ''}
        ">
          <i class="ph ph-broadcast" style="
            color: white;
            font-size: ${isSelected ? '18px' : '12px'};
            margin: 0;
          "></i>
        </div>
        ${isSelected ? '<style>@keyframes pulse { 0%, 100% { transform: scale(1.3); } 50% { transform: scale(1.4); } }</style>' : ''}
      `,
      className: 'custom-lora-node-icon',
      iconSize: [size, size],
      iconAnchor: [size/2, size/2],
    });
  };

  const formatLastSeen = (lastSeen: string) => {
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffMs = now.getTime() - lastSeenDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 24) {
      return `Hace ${Math.floor(diffHours / 24)} días`;
    } else if (diffHours > 0) {
      return `Hace ${diffHours}h ${diffMinutes}m`;
    } else if (diffMinutes > 0) {
      return `Hace ${diffMinutes}m`;
    } else {
      return 'Ahora mismo';
    }
  };

  if (!nodes || nodes.length === 0) {
    return (
      <div
        className="bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center"
        style={{ height }}
      >
        <div className="text-center text-slate-500">
          <i className="ph ph-broadcast text-4xl mb-2"></i>
          <p className="font-medium">No hay nodos para mostrar</p>
          <p className="text-sm">Agrega nodos LoRa para verlos en el mapa</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Mapa de Nodos LoRa</h3>
            <p className="text-sm text-slate-600">
              {nodes.length} nodo{nodes.length !== 1 ? 's' : ''} en la red
              {selectedNodeId && ` • ${selectedNodeId} seleccionado`}
            </p>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full border border-white shadow-sm"></div>
              <span className="text-slate-600">En línea ({nodes.filter(n => n.status === 'online').length})</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full border border-white shadow-sm"></div>
              <span className="text-slate-600">Fuera de línea ({nodes.filter(n => n.status === 'offline').length})</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full border border-white shadow-sm"></div>
              <span className="text-slate-600">Mantenimiento ({nodes.filter(n => n.status === 'maintenance').length})</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ height }} className="relative">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: '100%', width: '100%' }}
          ref={mapRef}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {nodes.map((node) => (
            <Marker
              key={node.id}
              position={node.position}
              icon={createNodeIcon(node.status, selectedNodeId === node.id)}
              eventHandlers={{
                click: () => onNodeSelect?.(node),
              }}
            >
              <Popup>
                <div className="p-3 min-w-72">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-slate-800 text-base">{node.id}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      node.status === 'online' ? 'bg-green-100 text-green-700' :
                      node.status === 'offline' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {node.status === 'online' ? 'En línea' :
                       node.status === 'offline' ? 'Fuera de línea' : 'Mantenimiento'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Batería:</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-12 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${node.batteryLevel > 50 ? 'bg-green-500' : node.batteryLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${node.batteryLevel}%` }}
                          ></div>
                        </div>
                        <span className="font-medium text-slate-800">{node.batteryLevel}%</span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Sensores:</span>
                      <span className="font-medium">{node.sensors.length}</span>
                    </div>
                    {node.distance !== undefined && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Distancia:</span>
                        <div className="flex items-center space-x-1">
                          <i className="ph ph-map-pin text-blue-600 text-sm"></i>
                          <span className="font-medium text-blue-700">
                            {node.distance < 1 ? `${(node.distance * 1000).toFixed(0)}m` : `${node.distance.toFixed(1)}km`}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-600">Última conexión:</span>
                      <span className="font-medium text-xs">{formatLastSeen(node.lastSeen)}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <div className="text-xs text-slate-500 mb-3">
                      📍 Lat: {node.position[0].toFixed(4)}, Lng: {node.position[1].toFixed(4)}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => centerOnNode(node)}
                        className="flex-1 px-3 py-2 bg-slate-600 text-white text-sm rounded-lg hover:bg-slate-700 transition-colors font-medium"
                      >
                        <i className="ph ph-target mr-2"></i>
                        Centrar
                      </button>
                      {onNodeSelect && (
                        <button
                          onClick={() => onNodeSelect(node)}
                          className="flex-1 px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                        >
                          <i className="ph ph-eye mr-2"></i>
                          Ver Detalles
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Marcador de ubicación del usuario */}
          {userLocation && (
            <Marker
              position={[userLocation.lat, userLocation.lng]}
              icon={createUserLocationIcon()}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold text-slate-800 text-sm">Tu Ubicación</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    📍 Lat: {userLocation.lat.toFixed(6)}, Lng: {userLocation.lng.toFixed(6)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Círculo de radio de cobertura */}
          {userLocation && showRadius && (
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={radius * 1000} // Convertir km a metros
              pathOptions={{
                color: '#3B82F6',
                fillColor: '#3B82F6',
                fillOpacity: 0.1,
                weight: 2,
                dashArray: '5, 5'
              }}
            >
              <Popup>
                <div className="p-2">
                  <h4 className="font-semibold text-slate-800 text-sm">Área de Cobertura</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Radio: {radius} km desde tu ubicación
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Nodos LoRa dentro de esta área serán visibles
                  </p>
                </div>
              </Popup>
            </Circle>
          )}
        </MapContainer>

        {/* Botones flotantes */}
        <div className="absolute top-4 right-4 z-[1000] flex flex-col space-y-2">
          {/* Botón para mostrar/ocultar radio */}
          <button
            onClick={onToggleRadius}
            disabled={!userLocation}
            className={`bg-white hover:bg-slate-50 border border-slate-300 rounded-lg p-3 shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
              showRadius ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' : ''
            }`}
            title={
              !userLocation
                ? 'Activa la ubicación para mostrar el radio'
                : showRadius
                ? 'Ocultar radio de cobertura'
                : 'Mostrar radio de cobertura'
            }
          >
            <i className={`ph ph-circle text-lg ${
              !userLocation
                ? 'text-slate-400'
                : showRadius
                ? 'text-blue-600'
                : 'text-slate-700'
            }`}></i>
          </button>

          {/* Botón para centrar en ubicación del usuario */}
          <button
            onClick={centerOnUserLocation}
            disabled={!userLocation}
            className="bg-white hover:bg-slate-50 border border-slate-300 rounded-lg p-3 shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            title={userLocation ? 'Centrar en mi ubicación' : 'Activa la ubicación para centrar'}
          >
            <i className={`ph ph-crosshair text-lg ${userLocation ? 'text-indigo-600' : 'text-slate-400'}`}></i>
          </button>

          {/* Botón para centrar en todos los nodos */}
          <button
            onClick={centerOnAllNodes}
            disabled={nodes.length === 0}
            className="bg-white hover:bg-slate-50 border border-slate-300 rounded-lg p-3 shadow-lg transition-all duration-200 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            title={nodes.length > 0 ? 'Centrar en todos los nodos' : 'No hay nodos para centrar'}
          >
            <i className={`ph ph-expand text-lg ${nodes.length > 0 ? 'text-slate-700' : 'text-slate-400'}`}></i>
          </button>
        </div>
      </div>
    </div>
  );
}