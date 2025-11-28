import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  MapEvent, 
  DashboardStats, 
  SensorConfig, 
  SensorAlert,
  CitizenReport,
  NeighborHelp,
  MapFilters,
  LoRaNode
} from '@/types';
import { alteaApi } from '@/services/api';

// Hook genérico para manejo de datos async
function useAsyncData<T>(
  fetchFunction: () => Promise<{ success: boolean; data: T; error?: string }>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetchFunction();
      if (response.success) {
        setData(response.data);
        setLastFetch(new Date());
      } else {
        setError(response.error || 'Error desconocido');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, lastFetch, refetch };
}

// Hook para eventos del mapa
export function useMapEvents(filters?: MapFilters, userLocation?: { lat: number; lng: number }, radiusKm: number = 10) {
  const [refreshInterval, setRefreshInterval] = useState<number | null>(30000); // 30 segundos
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchMapEvents = useCallback(
    () => alteaApi.getMapEvents(filters, userLocation, radiusKm),
    [filters, userLocation, radiusKm]
  );

  const { data, loading, error, lastFetch, refetch } = useAsyncData<MapEvent[]>(
    fetchMapEvents,
    [filters, userLocation, radiusKm]
  );

  // Auto-refresh para datos en tiempo real
  useEffect(() => {
    if (refreshInterval && !loading) {
      intervalRef.current = setInterval(() => {
        refetch();
      }, refreshInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [refreshInterval, loading, refetch]);

  const updateRefreshInterval = useCallback((ms: number | null) => {
    setRefreshInterval(ms);
  }, []);

  // Filtrar eventos por tipo
  const alerts = data?.filter((event): event is SensorAlert => event.type === 'alert') || [];
  const reports = data?.filter((event): event is CitizenReport => event.type === 'report') || [];
  const helpOffers = data?.filter((event): event is NeighborHelp => 
    event.type === 'help' && event.helpType === 'offer'
  ) || [];
  const helpRequests = data?.filter((event): event is NeighborHelp => 
    event.type === 'help' && event.helpType === 'request'
  ) || [];

  return {
    allEvents: data || [],
    alerts,
    reports,
    helpOffers,
    helpRequests,
    loading,
    error,
    lastFetch,
    refetch,
    refreshInterval,
    updateRefreshInterval
  };
}

// Hook específico para alertas de sensores
export function useSensorAlerts() {
  return useAsyncData(
    () => alteaApi.getSensorAlerts(),
    []
  );
}

// Hook para estadísticas del dashboard
export function useDashboardStats() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Datos mock para las estadísticas
  const mockStats: DashboardStats = {
    totalEvents: 47,
    activeAlerts: 8,
    resolvedToday: 12,
    activeHelp: 5,
    sensorsOnline: 8,
    responseTime: 15,
    communityParticipation: 73
  };

  const [data, setData] = useState<DashboardStats>(mockStats);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date>(new Date());

  // Simular variación en los datos cada vez que se actualiza
  const refetch = useCallback(() => {
    setLoading(true);
    
    // Simular delay de API
    setTimeout(() => {
      const variation = () => Math.floor(Math.random() * 5) - 2; // -2 a +2
      
      const updatedStats: DashboardStats = {
        totalEvents: Math.max(0, mockStats.totalEvents + variation()),
        activeAlerts: Math.max(0, mockStats.activeAlerts + variation()),
        resolvedToday: Math.max(0, mockStats.resolvedToday + Math.floor(Math.random() * 3)),
        activeHelp: Math.max(0, mockStats.activeHelp + variation()),
        sensorsOnline: Math.max(0, Math.min(10, mockStats.sensorsOnline + (Math.random() > 0.5 ? 1 : 0))),
        responseTime: Math.max(5, mockStats.responseTime + Math.floor(Math.random() * 10) - 5),
        communityParticipation: Math.max(0, Math.min(100, mockStats.communityParticipation + variation()))
      };
      
      setData(updatedStats);
      setLastFetch(new Date());
      setLoading(false);
    }, 800);
  }, []);

  // Auto-refresh cada minuto para estadísticas
  useEffect(() => {
    if (autoRefresh && !loading) {
      intervalRef.current = setInterval(() => {
        refetch();
      }, 60000); // 1 minuto

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoRefresh, loading, refetch]);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  return {
    stats: data,
    loading,
    error,
    lastFetch,
    refetch,
    autoRefresh,
    toggleAutoRefresh
  };
}

// Hook para configuración de sensores
export function useSensorsConfig() {
  return useAsyncData(
    () => alteaApi.getSensorsConfig(),
    []
  );
}

// === HOOKS ESPECÍFICOS PARA PANEL DE ADMINISTRACIÓN ===

// Hook para reportes pendientes de validación
export function usePendingReports() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const { data, loading, error, lastFetch, refetch } = useAsyncData(
    () => alteaApi.getPendingReports(),
    []
  );

  // Auto-refresh cada 30 segundos para reportes pendientes
  useEffect(() => {
    if (autoRefresh && !loading) {
      intervalRef.current = setInterval(() => {
        refetch();
      }, 30000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoRefresh, loading, refetch]);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  return {
    reports: data,
    loading,
    error,
    lastFetch,
    refetch,
    autoRefresh,
    toggleAutoRefresh
  };
}

// Hook para estadísticas del admin
export function useAdminStats() {
  return useAsyncData(() => alteaApi.getAdminStats());
}

// Hook para validar reportes
export function useReportValidation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateReport = useCallback(async (reportId: string, isValid: boolean, adminNotes?: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await alteaApi.validateReport(reportId, isValid, adminNotes);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al validar reporte';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    validateReport,
    loading,
    error
  };
}

// Hook para eventos por tipo (para modales)
export function useEventsByType() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Datos mock para diferentes tipos de eventos
  const mockEventsByType = {
    events: [
      {
        id: 'evt-1',
        type: 'report',
        title: 'Bache en Av. Insurgentes',
        location: 'Av. Insurgentes Sur 1234, Col. Del Valle',
        timestamp: 'Hace 2 horas',
        severity: 'medium' as 'medium',
        status: 'active' as 'active',
        coordinates: [19.4326, -99.1332] as [number, number],
        description: 'Bache de gran tamaño en carril derecho'
      },
      {
        id: 'evt-2', 
        type: 'sensor',
        title: 'Sensor de Inundación Activado',
        location: 'Río Churubusco y Eje 3 Sur',
        timestamp: 'Hace 45 minutos',
        severity: 'high' as 'high',
        status: 'active' as 'active',
        coordinates: [19.4284, -99.1276] as [number, number],
        description: 'Nivel de agua superior al normal'
      }
    ],
    alerts: [
      {
        id: 'alert-1',
        type: 'sensor',
        title: 'Alerta de Calidad del Aire',
        location: 'Zona Centro, CDMX',
        timestamp: 'Hace 1 hora',
        severity: 'high' as 'high',
        status: 'active' as 'active',
        coordinates: [19.4326, -99.1332] as [number, number],
        description: 'Índice de calidad del aire: 151 (No saludable)'
      }
    ],
    help: [
      {
        id: 'help-1',
        type: 'help-offer',
        title: 'Ofrezco transporte zona sur',
        location: 'Coyoacán, CDMX',
        timestamp: 'Hace 3 horas',
        severity: 'low' as 'low',
        status: 'active' as 'active',
        coordinates: [19.4400, -99.1400] as [number, number],
        description: 'Disponible hasta las 8 PM'
      }
    ],
    sensors: [
      {
        id: 'sensor-1',
        type: 'sensor',
        title: 'Sensor Nodo-001 Online',
        location: 'Parque México, Roma Norte',
        timestamp: 'Conectado',
        severity: 'low' as 'low',
        status: 'active' as 'active',
        coordinates: [19.4150, -99.1620] as [number, number],
        description: 'Funcionando correctamente'
      }
    ],
    resolved: [
      {
        id: 'resolved-1',
        type: 'report',
        title: 'Árbol caído removido',
        location: 'Parque Hundido, Col. Acacias',
        timestamp: 'Resuelto hace 2 horas',
        severity: 'medium' as 'medium',
        status: 'resolved' as 'resolved',
        coordinates: [19.3700, -99.1800] as [number, number],
        description: 'Árbol removido por servicios públicos'
      }
    ],
    response: [],
    community: []
  };

  const getEventsByType = useCallback(async (type: 'events' | 'alerts' | 'help' | 'sensors' | 'resolved' | 'response' | 'community') => {
    setLoading(true);
    setError(null);

    // Simular delay de API
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const events = mockEventsByType[type] || [];
      setLoading(false);
      return events;
    } catch (err) {
      const errorMessage = 'Error al cargar eventos';
      setError(errorMessage);
      setLoading(false);
      throw new Error(errorMessage);
    }
  }, []);

  return {
    getEventsByType,
    loading,
    error
  };
}

// Hook para crear reportes ciudadanos
export function useCreateCitizenReport() {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createReport = useCallback(async (
    report: Omit<CitizenReport, 'id' | 'timestamp' | 'verificationCount'>
  ): Promise<CitizenReport | null> => {
    setCreating(true);
    setError(null);

    try {
      const response = await alteaApi.createCitizenReport(report);
      if (response.success) {
        return response.data;
      } else {
        setError(response.error || 'Error al crear reporte');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
      return null;
    } finally {
      setCreating(false);
    }
  }, []);

  return { createReport, creating, error };
}

// Hook para manejo de filtros del mapa
export function useMapFilters() {
  const nowRef = useRef(Date.now()); // Almacenar timestamp inicial
  const [filters, setFilters] = useState<MapFilters>({
    types: ['alert', 'report', 'help'],
    status: ['active', 'pending'],
    dateRange: {
      from: new Date(nowRef.current - 7 * 24 * 60 * 60 * 1000).toISOString(), // últimos 7 días
      to: new Date().toISOString()
    }
  });

  const updateFilters = useCallback((newFilters: Partial<MapFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    const currentNow = Date.now();
    setFilters({
      types: ['alert', 'report', 'help'],
      status: ['active', 'pending'],
      dateRange: {
        from: new Date(currentNow - 7 * 24 * 60 * 60 * 1000).toISOString(),
        to: new Date().toISOString()
      }
    });
  }, []);

  return { filters, updateFilters, resetFilters };
}

// Hook para notificaciones en tiempo real (simulado)
export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Simular notificaciones aleatorias
  useEffect(() => {
    const interval = setInterval(() => {
      const shouldAddNotification = Math.random() < 0.3; // 30% chance cada 30 segundos
      
      if (shouldAddNotification) {
        const mockNotification = {
          id: `notif-${Date.now()}`,
          type: 'new_alert',
          title: 'Nueva Alerta',
          message: 'Se ha detectado un nuevo evento en tu zona.',
          timestamp: new Date().toISOString(),
          priority: 'medium',
          read: false
        };

        setNotifications(prev => [mockNotification, ...prev.slice(0, 9)]); // Máximo 10 notificaciones
        setUnreadCount(prev => prev + 1);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead
  };
}

// === HOOKS PARA NODOS LoRa ===

// Hook para obtener todos los nodos LoRa
export function useLoRaNodes() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const { data, loading, error, lastFetch, refetch } = useAsyncData<LoRaNode[]>(
    () => alteaApi.getLoRaNodes(),
    []
  );

  // Auto-refresh cada 30 segundos para monitoreo en tiempo real
  useEffect(() => {
    if (autoRefresh && !loading) {
      intervalRef.current = setInterval(() => {
        refetch();
      }, 30000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoRefresh, loading, refetch]);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  return {
    nodes: data,
    loading,
    error,
    lastFetch,
    refetch,
    autoRefresh,
    toggleAutoRefresh
  };
}

// Hook para obtener un nodo LoRa específico
export function useLoRaNode(id: string) {
  return useAsyncData<LoRaNode | null>(
    () => alteaApi.getLoRaNode(id),
    [id]
  );
}

// Hook para obtener datos históricos de un nodo LoRa
export function useLoRaNodeData(id: string, hours: number = 24) {
  return useAsyncData(
    () => alteaApi.getLoRaNodeData(id, hours),
    [id, hours]
  );
}

// Hook para operaciones CRUD de nodos LoRa
export function useLoRaNodeOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createNode = useCallback(async (node: Omit<LoRaNode, 'id'>): Promise<LoRaNode | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await alteaApi.createLoRaNode(node);
      if (response.success) {
        return response.data;
      } else {
        setError(response.error || 'Error al crear nodo');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateNode = useCallback(async (id: string, updates: Partial<LoRaNode>): Promise<LoRaNode | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await alteaApi.updateLoRaNode(id, updates);
      if (response.success) {
        return response.data;
      } else {
        setError(response.message || 'Error al actualizar nodo');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteNode = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const response = await alteaApi.deleteLoRaNode(id);
      return response.success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createNode,
    updateNode,
    deleteNode,
    loading,
    error
  };
}