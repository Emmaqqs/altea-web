'use client';

import { LoRaNodeWithDistance } from '@/types';
import { useState } from 'react';

interface LoRaNodeCardProps {
  node: LoRaNodeWithDistance;
  onEdit?: (node: LoRaNodeWithDistance) => void;
  onDelete?: (nodeId: string) => void;
  onViewDetails?: (node: LoRaNodeWithDistance) => void;
}

export default function LoRaNodeCard({ node, onEdit, onDelete, onViewDetails }: LoRaNodeCardProps) {
  const [showActions, setShowActions] = useState(false);

  const getStatusColor = (status: LoRaNodeWithDistance['status']) => {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'offline':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: LoRaNodeWithDistance['status']) => {
    switch (status) {
      case 'online':
        return 'ph ph-wifi-high';
      case 'offline':
        return 'ph ph-wifi-slash';
      case 'maintenance':
        return 'ph ph-wrench';
      default:
        return 'ph ph-question';
    }
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-600';
    if (level > 20) return 'text-yellow-600';
    return 'text-red-600';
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

  return (
    <div
      className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => onViewDetails?.(node)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
            <i className="ph ph-broadcast text-indigo-600 text-lg"></i>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{node.id}</h3>
            <p className="text-sm text-slate-500">
              {node.sensors.length} sensor{node.sensors.length !== 1 ? 'es' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {node.distance !== undefined && (
            <div className="flex items-center space-x-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-200">
              <i className="ph ph-map-pin text-sm"></i>
              <span>{node.distance < 1 ? `${(node.distance * 1000).toFixed(0)}m` : `${node.distance.toFixed(1)}km`}</span>
            </div>
          )}
          <span className={`px-2 py-1 rounded-full text-xs font-medium border flex items-center ${getStatusColor(node.status)}`}>
            <i className={`${getStatusIcon(node.status)} mr-1 text-sm`}></i>
            {node.status === 'online' ? 'En línea' :
             node.status === 'offline' ? 'Fuera de línea' : 'Mantenimiento'}
          </span>

          {showActions && (
            <div className="flex space-x-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit?.(node);
                }}
                className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                title="Editar nodo"
              >
                <i className="ph ph-pencil text-sm"></i>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(node.id);
                }}
                className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                title="Eliminar nodo"
              >
                <i className="ph ph-trash text-sm"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Última conexión:</span>
          <span className="font-medium">{formatLastSeen(node.lastSeen)}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Batería:</span>
          <div className="flex items-center space-x-2">
            <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${node.batteryLevel > 50 ? 'bg-green-500' : node.batteryLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${node.batteryLevel}%` }}
              ></div>
            </div>
            <span className={`font-medium ${getBatteryColor(node.batteryLevel)}`}>
              {node.batteryLevel}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Ubicación:</span>
          <span className="font-medium text-slate-800">
            {node.position[0].toFixed(4)}, {node.position[1].toFixed(4)}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="flex flex-wrap gap-1">
          {node.sensors.slice(0, 2).map(sensor => (
            <span
              key={sensor.id}
              className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs"
            >
              {sensor.type === 'flood' ? '🌊 Inundación' :
               sensor.type === 'air_quality' ? '💨 Calidad Aire' :
               sensor.type === 'earthquake' ? '🌋 Sismo' :
               sensor.type === 'fire' ? '🔥 Incendio' : sensor.type}
            </span>
          ))}
          {node.sensors.length > 2 && (
            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">
              +{node.sensors.length - 2} más
            </span>
          )}
        </div>
      </div>
    </div>
  );
}