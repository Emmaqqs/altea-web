'use client';

import dynamic from 'next/dynamic';
import { LoRaNodeWithDistance } from '@/types';

// Componente de mapa que carga react-leaflet dinámicamente
const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center" style={{ height: '400px' }}>
      <div className="text-center text-slate-500">
        <i className="ph ph-map text-4xl mb-2"></i>
        <p className="font-medium">Cargando mapa...</p>
      </div>
    </div>
  )
});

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

interface LoRaMapViewProps {
  nodes: LoRaNodeWithDistance[];
  height?: string;
  onNodeSelect?: (node: LoRaNodeWithDistance) => void;
  selectedNodeId?: string;
  userLocation?: { lat: number; lng: number } | null;
  radius?: number;
  showRadius?: boolean;
  onToggleRadius?: () => void;
}

export default function LoRaMapView({ 
  nodes, 
  height = '400px', 
  onNodeSelect, 
  selectedNodeId, 
  userLocation,
  radius = 10,
  showRadius = false,
  onToggleRadius
}: LoRaMapViewProps) {
  return (
    <MapComponent
      nodes={nodes}
      height={height}
      onNodeSelect={onNodeSelect}
      selectedNodeId={selectedNodeId}
      userLocation={userLocation}
      radius={radius}
      showRadius={showRadius}
      onToggleRadius={onToggleRadius}
    />
  );
}