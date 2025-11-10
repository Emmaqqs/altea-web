'use client';

import { useDashboardStats } from '@/hooks/useData';
import { useState, useCallback } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    label: string;
    isPositive?: boolean;
  };
  loading?: boolean;
  onClick?: () => void;
  isClickable?: boolean;
}

interface EventDetail {
  id: string;
  type: string;
  title: string;
  location: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'in-progress';
  coordinates: [number, number];
  description?: string;
  distance?: number;
}

function StatsCard({ title, value, subtitle, icon, trend, loading, onClick, isClickable }: StatsCardProps) {
  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-slate-200 rounded animate-pulse mb-2"></div>
            <div className="h-8 bg-slate-200 rounded animate-pulse mb-1"></div>
            <div className="h-3 bg-slate-200 rounded animate-pulse w-2/3"></div>
          </div>
          <div className="h-12 w-12 bg-slate-200 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`bg-white p-6 rounded-2xl border border-slate-100 shadow-sm transition-all ${
        isClickable 
          ? 'hover:shadow-lg hover:border-indigo-200 cursor-pointer transform hover:-translate-y-1' 
          : 'hover:shadow-md'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
          {subtitle && (
            <p className="text-sm text-slate-500">{subtitle}</p>
          )}
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              <span className={`mr-1 ${trend.isPositive ? '↗' : '↘'}`}>
                {trend.isPositive ? '↗' : '↘'}
              </span>
              {Math.abs(trend.value)}% {trend.label}
            </div>
          )}
          {isClickable && (
            <div className="flex items-center mt-2 text-xs text-indigo-600">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Ver detalles
            </div>
          )}
        </div>
        <div className="h-12 w-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
          {icon}
        </div>
      </div>
    </div>
  );
}

function EventsModal({ 
  isOpen, 
  onClose, 
  title, 
  events,
  onEventClick 
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  events: EventDetail[];
  onEventClick: (event: EventDetail) => void;
}) {
  if (!isOpen) return null;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-800 bg-red-100 border-red-300';
      case 'high': return 'text-orange-800 bg-orange-100 border-orange-300';
      case 'medium': return 'text-yellow-800 bg-yellow-100 border-yellow-300';
      default: return 'text-blue-800 bg-blue-100 border-blue-300';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'critical': return 'Crítico';
      case 'high': return 'Alto';
      case 'medium': return 'Medio';
      default: return 'Bajo';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'text-green-800 bg-green-100 border-green-300';
      case 'in-progress': return 'text-blue-800 bg-blue-100 border-blue-300';
      default: return 'text-red-800 bg-red-100 border-red-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'resolved': return 'Resuelto';
      case 'in-progress': return 'En Progreso';
      default: return 'Activo';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'flood':
        return (
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        );
      case 'sensor':
        return (
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        );
      case 'pothole':
        return (
          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
        );
      case 'tree':
        return (
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
        );
      case 'help-offer':
        return (
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
        );
      case 'help-request':
        return (
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Events List */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p>No hay eventos disponibles</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-5 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer transition-all shadow-sm hover:shadow-md"
                >
                  <div className="flex items-start space-x-4">
                    {/* Event Type Icon */}
                    {getTypeIcon(event.type)}
                    
                    <div className="flex-1 min-w-0">
                      {/* Title and Badges Row */}
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-800 truncate pr-4">
                          {event.title}
                        </h3>
                        <div className="flex space-x-2 shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(event.severity)}`}>
                            {getSeverityText(event.severity)}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(event.status)}`}>
                            {getStatusText(event.status)}
                          </span>
                        </div>
                      </div>
                      
                      {/* Event Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {/* Location */}
                        <div className="flex items-start space-x-2">
                          <svg className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ubicación</p>
                            <p className="text-sm text-gray-700 font-medium">{event.location}</p>
                          </div>
                        </div>
                        
                        {/* Timestamp */}
                        <div className="flex items-start space-x-2">
                          <svg className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Tiempo</p>
                            <p className="text-sm text-gray-700">{event.timestamp}</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Action Button */}
                      <div className="pt-3 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-indigo-600 text-sm font-medium">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            Ver ubicación en mapa
                          </div>
                          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-center text-sm text-gray-600">
            Mostrando {events.length} eventos. Haz clic en cualquier evento para verlo en el mapa.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardStats() {
  const { stats, loading, error, lastFetch, refetch, autoRefresh, toggleAutoRefresh } = useDashboardStats();
  const [selectedModal, setSelectedModal] = useState<{
    type: string;
    title: string;
    events: EventDetail[];
  } | null>(null);

  // Datos mock de eventos para demostración
  const getMockEvents = (type: string): EventDetail[] => {
    switch (type) {
      case 'alerts':
        return [
          {
            id: '1',
            type: 'flood',
            title: 'Alerta de Inundación',
            location: 'Canal Principal - Sector Norte',
            timestamp: 'Hace 15 minutos',
            severity: 'critical',
            status: 'active',
            coordinates: [19.2580, -98.8350],
            description: 'Nivel del agua ha subido 50cm en los últimos 30 minutos. Se recomienda evacuar la zona inmediatamente.',
            distance: 2.3
          },
          {
            id: '2',
            type: 'sensor',
            title: 'Sensor Desconectado',
            location: 'Puente Chalco - Sensor #3',
            timestamp: 'Hace 1 hora',
            severity: 'high',
            status: 'in-progress',
            coordinates: [19.2600, -98.8280],
            description: 'Sensor de nivel de agua perdió conexión. Equipo técnico en camino para revisión.',
            distance: 4.7
          }
        ];
      case 'reports':
        return [
          {
            id: '3',
            type: 'pothole',
            title: 'Bache Reportado',
            location: 'Av. Tláhuac km 4.5',
            timestamp: 'Hace 30 minutos',
            severity: 'medium',
            status: 'active',
            coordinates: [19.2620, -98.8200],
            description: 'Bache de aproximadamente 1m de diámetro está causando daños a vehículos.',
            distance: 3.2
          },
          {
            id: '4',
            type: 'tree',
            title: 'Árbol Caído',
            location: 'Calle Primavera esquina con Rosa',
            timestamp: 'Hace 2 horas',
            severity: 'high',
            status: 'in-progress',
            coordinates: [19.2550, -98.8400],
            description: 'Árbol grande bloqueando completamente el tráfico vehicular y peatonal.',
            distance: 2.8
          }
        ];
      case 'help':
        return [
          {
            id: '5',
            type: 'help-offer',
            title: 'Ofrezco Transporte',
            location: 'Centro de Chalco',
            timestamp: 'Hace 45 minutos',
            severity: 'low',
            status: 'active',
            coordinates: [19.2590, -98.8320],
            description: 'Vehículo disponible para evacuar familias o transportar suministros de emergencia.',
            distance: 1.8
          },
          {
            id: '6',
            type: 'help-request',
            title: 'Necesito Medicamentos',
            location: 'Colonia San Juan',
            timestamp: 'Hace 1 hora',
            severity: 'medium',
            status: 'active',
            coordinates: [19.2610, -98.8250],
            description: 'Medicamentos para diabetes e hipertensión agotados debido a aislamiento por inundación.',
            distance: 2.1
          }
        ];
      default:
        return [];
    }
  };

  const handleCardClick = useCallback((type: string, title: string) => {
    const events = getMockEvents(type);
    setSelectedModal({ type, title, events });
  }, []);

  const handleEventClick = useCallback((event: EventDetail) => {
    // Cerrar modal
    setSelectedModal(null);
    
    // Scroll suave al mapa
    setTimeout(() => {
      const mapElement = document.getElementById('mapa');
      if (mapElement) {
        mapElement.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
    
    // TODO: Aquí puedes agregar lógica para centrar el mapa en las coordenadas del evento
    console.log('Navegando al evento en el mapa:', event);
  }, []);

  if (error) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-red-200 shadow-sm">
        <div className="text-center">
          <div className="text-red-600 mb-2">
            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-red-800 mb-2">Error al cargar estadísticas</h3>
          <button 
            onClick={refetch}
            className="text-xs bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con controles */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Red ALTEA en Tiempo Real</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleAutoRefresh}
            className={`text-sm px-3 py-1 rounded-lg transition-colors ${
              autoRefresh 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {autoRefresh ? '🟢 Auto-actualización' : '⚪ Manual'}
          </button>
          {lastFetch && (
            <span className="text-xs text-slate-500">
              Actualizado: {lastFetch.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Grid de estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          title="Eventos Totales"
          value={stats?.totalEvents || 0}
          subtitle="En las últimas 24h"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          trend={{
            value: 12,
            label: 'vs ayer',
            isPositive: false
          }}
          onClick={() => handleCardClick('events', 'Eventos Totales')}
          isClickable={true}
        />

        <StatsCard
          title="Alertas Activas"
          value={stats?.activeAlerts || 0}
          subtitle="Requieren atención"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
          onClick={() => handleCardClick('alerts', 'Alertas Activas')}
          isClickable={true}
        />

        <StatsCard
          title="Casos Resueltos Hoy"
          value={stats?.resolvedToday || 0}
          subtitle="Problemas solucionados"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          trend={{
            value: 8,
            label: 'vs ayer',
            isPositive: true
          }}
          onClick={() => handleCardClick('resolved', 'Casos Resueltos Hoy')}
          isClickable={true}
        />

        <StatsCard
          title="Ayuda Activa"
          value={stats?.activeHelp || 0}
          subtitle="Ofertas y solicitudes"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          }
          onClick={() => handleCardClick('help', 'Ayuda Activa')}
          isClickable={true}
        />
      </div>

      {/* Estadísticas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Sensores Online"
          value={`${stats?.sensorsOnline || 0}/10`}
          subtitle="Red de sensores LoRa"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
          }
          onClick={() => handleCardClick('sensors', 'Sensores Online')}
          isClickable={true}
        />

        <StatsCard
          title="Tiempo de Respuesta"
          value={`${stats?.responseTime || 0} min`}
          subtitle="Promedio de atención"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          trend={{
            value: 15,
            label: 'vs promedio',
            isPositive: true
          }}
          onClick={() => handleCardClick('response', 'Tiempo de Respuesta')}
          isClickable={true}
        />

        <StatsCard
          title="Participación Comunitaria"
          value={`${stats?.communityParticipation || 0}%`}
          subtitle="Vecinos activos"
          loading={loading}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          onClick={() => handleCardClick('community', 'Participación Comunitaria')}
          isClickable={true}
        />
      </div>

      {/* Modal de eventos */}
      {selectedModal && (
        <EventsModal
          isOpen={true}
          title={selectedModal.title}
          events={selectedModal.events}
          onClose={() => setSelectedModal(null)}
          onEventClick={handleEventClick}
        />
      )}
    </div>
  );
}