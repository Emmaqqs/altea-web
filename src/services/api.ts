import { 
  MapEvent, 
  SensorAlert, 
  CitizenReport, 
  NeighborHelp, 
  DashboardStats, 
  SensorConfig,
  ApiResponse,
  MapFilters 
} from '@/types';

// Función para calcular distancia entre dos puntos geográficos usando la fórmula de Haversine
export function calculateDistance(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  const R = 6371; // Radio de la Tierra en kilómetros
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distancia en kilómetros
}

// Función para filtrar eventos por ubicación y radio
export function filterEventsByLocation(
  events: MapEvent[], 
  userLat: number, 
  userLon: number, 
  radiusKm: number = 10
): MapEvent[] {
  return events.filter(event => {
    const [eventLat, eventLon] = event.position;
    const distance = calculateDistance(userLat, userLon, eventLat, eventLon);
    return distance <= radiusKm;
  });
}

// Datos mock más realistas para Ciudad de México
const mockSensorAlerts: SensorAlert[] = [
  {
    id: 'sensor-001',
    type: 'alert',
    sensorId: 'FLOOD-XOCH-01',
    sensorType: 'flood',
    position: [19.4155, -99.1034], // Xochimilco
    title: '¡ALERTA CRÍTICA!',
    description: 'Nivel crítico de agua detectado en Canal Nacional. Evacuar zona inmediatamente.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // hace 15 min
    status: 'active',
    severity: 'critical',
    currentReading: 3.2,
    threshold: 2.5,
    unit: 'metros',
    automaticAlert: true
  },
  {
    id: 'sensor-002',
    type: 'alert',
    sensorId: 'FLOOD-TLA-02', 
    sensorType: 'flood',
    position: [19.2836, -99.2076], // Tlalpan
    title: 'Alerta Media',
    description: 'Nivel de agua elevado en Río Magdalena. Monitoreo continuo.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // hace 2 horas
    status: 'active',
    severity: 'medium',
    currentReading: 1.8,
    threshold: 1.5,
    unit: 'metros',
    automaticAlert: true
  }
];

const mockCitizenReports: CitizenReport[] = [
  {
    id: 'report-001',
    type: 'report',
    position: [19.4328, -99.1332], // Centro Histórico
    title: 'Árbol Caído',
    description: 'Árbol grande bloqueando completamente Av. Madero frente a Palacio de Bellas Artes.',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'infrastructure',
    subcategory: 'fallen_tree',
    priority: 'high',
    verificationCount: 3,
    reportedBy: 'María González',
    images: ['/mock-images/tree-fallen-madero.jpg'],
    governmentResponse: {
      assignedTo: 'Brigada de Protección Civil - Centro',
      estimatedResolution: '2 horas',
      currentStatus: 'En camino al sitio'
    }
  },
  {
    id: 'report-002',
    type: 'report',
    position: [19.3895, -99.1638], // Roma Norte
    title: 'Fuga de Agua',
    description: 'Fuga importante en cruce de Alvaro Obregón y Orizaba. Agua acumulándose.',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'public_services',
    subcategory: 'water_leak',
    priority: 'medium',
    verificationCount: 5,
    reportedBy: 'Carlos Mendoza'
  },
  {
    id: 'report-003',
    type: 'report',
    position: [19.3319, -99.1900], // Coyoacán
    title: 'Bache Peligroso',
    description: 'Bache grande en Av. División del Norte, ya causó daño a varios vehículos.',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'infrastructure',
    subcategory: 'pothole',
    priority: 'high',
    verificationCount: 8,
    reportedBy: 'Ana Serrano'
  },
  {
    id: 'report-004',
    type: 'report',
    position: [19.5014, -99.1271], // Guadalupe Inn
    title: 'Alumbrado Dañado',
    description: 'Varias lámparas sin funcionar en Av. San Jerónimo, zona muy oscura por las noches.',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'public_services',
    subcategory: 'street_lighting',
    priority: 'medium',
    verificationCount: 4,
    reportedBy: 'Jorge Ramírez'
  }
];

// Reportes pendientes específicos para el panel de administración
let mockPendingReports: CitizenReport[] = [
  {
    id: 'pending-001',
    type: 'report',
    position: [19.4155, -99.1034],
    title: 'Reporte de Inundación',
    description: 'El agua ya subió a la banqueta en la esquina de Juárez e Hidalgo. No pasan autos.',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'environment',
    subcategory: 'flood',
    priority: 'high',
    verificationCount: 0,
    reportedBy: '+52 55 **** 1234',
    contactInfo: 'WhatsApp: +52 555 000 0000',
    images: ['IMG_2025.jpg']
  },
  {
    id: 'pending-002',
    type: 'report',
    position: [19.3677, -99.1755],
    title: 'Obstrucción Vial (Árbol)',
    description: 'Se cayó una rama grande sobre los cables de luz.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'infrastructure',
    subcategory: 'fallen_tree',
    priority: 'high',
    verificationCount: 0,
    reportedBy: '+52 55 **** 9876',
    contactInfo: 'WhatsApp: +52 555 000 0000'
  },
  {
    id: 'pending-003',
    type: 'report',
    position: [19.2836, -99.2076],
    title: 'Bache Peligroso',
    description: 'Hay un hoyo muy grande en la avenida principal que ya dañó varios carros.',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'infrastructure',
    subcategory: 'pothole',
    priority: 'high',
    verificationCount: 0,
    reportedBy: '+52 55 **** 7890',
    contactInfo: 'WhatsApp: +52 555 000 0000'
  },
  {
    id: 'pending-004',
    type: 'report',
    position: [19.4328, -99.1332],
    title: 'Fuga de Gas',
    description: 'Huele mucho a gas cerca del mercado, creo que hay una fuga.',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'public_services',
    subcategory: 'gas_leak',
    priority: 'urgent',
    verificationCount: 0,
    reportedBy: '+52 55 **** 4567',
    contactInfo: 'WhatsApp: +52 555 000 0000'
  },
  {
    id: 'pending-015',
    type: 'report',
    position: [19.4328, -99.1335],
    title: 'Fuga de Gas',
    description: 'Huele mucho a gas cerca del mercado, creo que hay una fuga.',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'public_services',
    subcategory: 'gas_leak',
    priority: 'urgent',
    verificationCount: 0,
    reportedBy: '+52 55 **** 4567',
    contactInfo: 'WhatsApp: +52 555 000 0000'
  },
  {
    id: 'pending-005',
    type: 'report',
    position: [19.3895, -99.1638],
    title: 'Ofrecimiento de Ayuda',
    description: 'Tengo 10 costales de arena disponibles si alguien necesita para las inundaciones.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    category: 'other',
    subcategory: 'community_help',
    priority: 'low',
    verificationCount: 0,
    reportedBy: '+52 55 **** 5555',
    contactInfo: 'WhatsApp: +52 555 000 0000'
  }
];

// Estadísticas específicas para el panel de administración
let mockAdminStats = {
  pendingReports: 5,
  validatedToday: 45,
  falseReports: 3,
  averageResponseTime: 18
};

const mockNeighborHelp: NeighborHelp[] = [
  {
    id: 'help-001',
    type: 'help',
    helpType: 'offer',
    position: [19.4069, -99.1716], // Condesa
    title: 'Transporte Disponible',
    description: 'Camioneta pickup disponible para traslados de emergencia o mudanzas.',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'transport',
    details: {
      capacity: 4,
      availability: 'Lunes a Viernes 6PM-10PM, Sábados todo el día'
    },
    urgency: 'low',
    fulfilled: false,
    reportedBy: 'Roberto Martín',
    contactInfo: 'WhatsApp: 55-1234-5678'
  },
  {
    id: 'help-002',
    type: 'help',
    helpType: 'request',
    position: [19.3677, -99.1755], // Del Valle
    title: 'URGENTE: Medicamento',
    description: 'Necesito insulina para diabético. Farmacia más cercana cerrada por inundación.',
    timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'medical',
    details: {
      requirements: ['Insulina NPH 100 UI/ml', 'Jeringas desechables']
    },
    urgency: 'emergency',
    fulfilled: false,
    reportedBy: 'Ana Herrera',
    contactInfo: 'WhatsApp: 55-9876-5432'
  },
  {
    id: 'help-003',
    type: 'help',
    helpType: 'offer',
    position: [19.3592, -99.1758], // Narvarte
    title: 'Refugio Temporal',
    description: 'Casa disponible para familias afectadas por inundación. Capacidad para 6 personas.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'shelter',
    details: {
      capacity: 6,
      availability: 'Disponible inmediatamente, hasta por una semana'
    },
    urgency: 'medium',
    fulfilled: false,
    reportedBy: 'Familia López',
    contactInfo: 'Tel: 55-1111-2222'
  },
  {
    id: 'help-004',
    type: 'help',
    helpType: 'request',
    position: [19.2836, -99.2076], // Tlalpan
    title: 'Necesito Bomba de Agua',
    description: 'Casa inundada, necesito bomba para sacar el agua. Ofrezco pago por el servicio.',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    category: 'services',
    details: {
      requirements: ['Bomba para agua', 'Mangueras']
    },
    urgency: 'high',
    fulfilled: false,
    reportedBy: 'Pedro Castillo',
    contactInfo: 'WhatsApp: 55-4444-3333'
  }
];

// Simulación de delay de red
const simulateNetworkDelay = (ms: number = 800): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Servicio principal de la API
export class AlteaApiService {
  private static instance: AlteaApiService;
  
  static getInstance(): AlteaApiService {
    if (!AlteaApiService.instance) {
      AlteaApiService.instance = new AlteaApiService();
    }
    return AlteaApiService.instance;
  }

  // Obtener todos los eventos del mapa
  async getMapEvents(filters?: MapFilters, userLocation?: { lat: number; lng: number }, radiusKm: number = 10): Promise<ApiResponse<MapEvent[]>> {
    await simulateNetworkDelay();
    
    let allEvents: MapEvent[] = [
      ...mockSensorAlerts,
      ...mockCitizenReports, 
      ...mockNeighborHelp
    ];

    // Aplicar filtros de ubicación primero si está disponible
    if (userLocation) {
      allEvents = filterEventsByLocation(allEvents, userLocation.lat, userLocation.lng, radiusKm);
    }

    // Aplicar otros filtros si existen
    if (filters) {
      if (filters.types.length > 0) {
        allEvents = allEvents.filter(event => filters.types.includes(event.type));
      }
      if (filters.status.length > 0) {
        allEvents = allEvents.filter(event => filters.status.includes(event.status));
      }
      // Aplicar filtro por área si existe (además del filtro por ubicación del usuario)
      if (filters.area && !userLocation) {
        allEvents = filterEventsByLocation(
          allEvents, 
          filters.area.center[0], 
          filters.area.center[1], 
          filters.area.radius
        );
      }
    }

    return {
      success: true,
      data: allEvents,
      timestamp: new Date().toISOString(),
      message: userLocation 
        ? `${allEvents.length} eventos encontrados en un radio de ${radiusKm} km`
        : `${allEvents.length} eventos encontrados`
    };
  }

  // Obtener alertas de sensores específicamente
  async getSensorAlerts(): Promise<ApiResponse<SensorAlert[]>> {
    await simulateNetworkDelay();
    
    return {
      success: true,
      data: mockSensorAlerts,
      timestamp: new Date().toISOString()
    };
  }

  // Obtener reportes ciudadanos
  async getCitizenReports(): Promise<ApiResponse<CitizenReport[]>> {
    await simulateNetworkDelay();
    
    return {
      success: true,
      data: mockCitizenReports,
      timestamp: new Date().toISOString()
    };
  }

  // Obtener ayuda vecinal
  async getNeighborHelp(): Promise<ApiResponse<NeighborHelp[]>> {
    await simulateNetworkDelay();
    
    return {
      success: true,
      data: mockNeighborHelp,
      timestamp: new Date().toISOString()
    };
  }

  // Obtener estadísticas del dashboard
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    await simulateNetworkDelay();
    
    const stats: DashboardStats = {
      totalEvents: mockSensorAlerts.length + mockCitizenReports.length + mockNeighborHelp.length,
      activeAlerts: mockSensorAlerts.filter(a => a.status === 'active').length,
      resolvedToday: 12, // Simulado
      activeHelp: mockNeighborHelp.filter(h => !h.fulfilled).length,
      sensorsOnline: 8,
      responseTime: 18, // minutos promedio
      communityParticipation: 76 // porcentaje
    };

    return {
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    };
  }

  // Obtener configuración de sensores
  async getSensorsConfig(): Promise<ApiResponse<SensorConfig[]>> {
    await simulateNetworkDelay();
    
    const sensors: SensorConfig[] = [
      {
        id: 'FLOOD-XOCH-01',
        name: 'Canal Nacional - Xochimilco',
        type: 'flood',
        position: [19.4155, -99.1034],
        isOnline: true,
        lastReading: {
          value: 3.2,
          unit: 'metros',
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        },
        thresholds: {
          low: 0.8,
          medium: 1.5,
          high: 2.5,
          critical: 3.0
        },
        batteryLevel: 45,
        signalStrength: 92
      },
      {
        id: 'FLOOD-TLA-02',
        name: 'Río Magdalena - Tlalpan',
        type: 'flood',
        position: [19.2836, -99.2076],
        isOnline: true,
        lastReading: {
          value: 1.8,
          unit: 'metros',
          timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString()
        },
        thresholds: {
          low: 0.5,
          medium: 1.0,
          high: 1.5,
          critical: 2.0
        },
        batteryLevel: 78,
        signalStrength: 85
      }
    ];

    return {
      success: true,
      data: sensors,
      timestamp: new Date().toISOString()
    };
  }

  // Crear nuevo reporte ciudadano
  async createCitizenReport(report: Omit<CitizenReport, 'id' | 'timestamp' | 'verificationCount'>): Promise<ApiResponse<CitizenReport>> {
    await simulateNetworkDelay(1200); // Simular tiempo de subida
    
    const newReport: CitizenReport = {
      ...report,
      id: `report-${Date.now()}`,
      timestamp: new Date().toISOString(),
      verificationCount: 1
    };

    // En la implementación real, aquí se haría POST al backend
    mockCitizenReports.push(newReport);
    
    return {
      success: true,
      data: newReport,
      timestamp: new Date().toISOString(),
      message: 'Reporte creado exitosamente'
    };
  }

  // Actualizar estado de evento
  async updateEventStatus(eventId: string, newStatus: MapEvent['status']): Promise<ApiResponse<boolean>> {
    await simulateNetworkDelay();
    
    // En la implementación real, aquí se haría PATCH al backend
    
    return {
      success: true,
      data: true,
      timestamp: new Date().toISOString(),
      message: `Estado actualizado a ${newStatus}`
    };
  }

  // === FUNCIONES ESPECÍFICAS PARA PANEL DE ADMINISTRACIÓN ===
  
  // Obtener reportes pendientes de validación
  async getPendingReports(): Promise<ApiResponse<CitizenReport[]>> {
    await simulateNetworkDelay();
    
    return {
      success: true,
      data: mockPendingReports.filter(r => r.status === 'pending'),
      timestamp: new Date().toISOString(),
      message: `${mockPendingReports.filter(r => r.status === 'pending').length} reportes pendientes`
    };
  }

  // Obtener estadísticas del panel de administración
  async getAdminStats(): Promise<ApiResponse<typeof mockAdminStats>> {
    await simulateNetworkDelay();
    
    return {
      success: true,
      data: mockAdminStats,
      timestamp: new Date().toISOString()
    };
  }

  // Validar un reporte (aprobar)
  async validateReport(reportId: string, isValid: boolean, adminNotes?: string): Promise<ApiResponse<boolean>> {
    await simulateNetworkDelay(1500);
    
    // En la implementación real, aquí se actualizaría el estado en el backend
    const reportIndex = mockPendingReports.findIndex(r => r.id === reportId);
    if (reportIndex !== -1) {
      mockPendingReports[reportIndex].status = isValid ? 'active' : 'resolved';
      if (isValid) {
        // Si se valida, también se agrega a los reportes principales
        mockCitizenReports.push({
          ...mockPendingReports[reportIndex],
          status: 'active',
          verificationCount: 1
        });
      }
    }
    
    // Actualizar estadísticas
    if (isValid) {
      mockAdminStats.validatedToday += 1;
      mockAdminStats.pendingReports -= 1;
    } else {
      mockAdminStats.falseReports += 1;
      mockAdminStats.pendingReports -= 1;
    }
    
    return {
      success: true,
      data: true,
      timestamp: new Date().toISOString(),
      message: isValid ? 'Reporte validado y publicado' : 'Reporte marcado como falso'
    };
  }

  // Obtener eventos para modales específicos
  async getEventsByType(type: 'alerts' | 'reports' | 'help' | 'sensors' | 'resolved' | 'response' | 'community'): Promise<ApiResponse<any[]>> {
    await simulateNetworkDelay();
    
    let events: any[] = [];
    
    switch (type) {
      case 'alerts':
        events = mockSensorAlerts.map(alert => ({
          id: alert.id,
          type: alert.sensorType,
          title: alert.title,
          location: `Sensor ${alert.sensorId}`,
          timestamp: new Date(alert.timestamp).toLocaleDateString('es-MX', { 
            hour: '2-digit', minute: '2-digit' 
          }),
          severity: alert.severity,
          status: alert.status,
          coordinates: alert.position,
          description: alert.description,
          distance: Math.round(Math.random() * 5 * 10) / 10
        }));
        break;
        
      case 'reports':
        events = mockCitizenReports.filter(r => r.status === 'active').map(report => ({
          id: report.id,
          type: report.subcategory,
          title: report.title,
          location: report.reportedBy || 'Ubicación reportada',
          timestamp: new Date(report.timestamp).toLocaleDateString('es-MX', { 
            hour: '2-digit', minute: '2-digit' 
          }),
          severity: report.priority === 'urgent' ? 'critical' : report.priority,
          status: report.status,
          coordinates: report.position,
          description: report.description,
          distance: Math.round(Math.random() * 5 * 10) / 10
        }));
        break;
        
      case 'help':
        events = mockNeighborHelp.filter(h => !h.fulfilled).map(help => ({
          id: help.id,
          type: `help-${help.helpType}`,
          title: help.title,
          location: help.reportedBy || 'Vecino local',
          timestamp: new Date(help.timestamp).toLocaleDateString('es-MX', { 
            hour: '2-digit', minute: '2-digit' 
          }),
          severity: help.urgency === 'emergency' ? 'critical' : help.urgency,
          status: help.status,
          coordinates: help.position,
          description: help.description,
          distance: Math.round(Math.random() * 5 * 10) / 10
        }));
        break;
        
      case 'sensors':
        // Simulamos eventos de sensores offline o con problemas
        events = [
          {
            id: 'sensor-offline-1',
            type: 'sensor',
            title: 'Sensor Desconectado',
            location: 'Canal Norte - Sensor #3',
            timestamp: 'Hace 1 hora',
            severity: 'high',
            status: 'in-progress',
            coordinates: [19.2600, -98.8280],
            description: 'Sensor perdió conexión. Equipo técnico en camino.',
            distance: 4.7
          }
        ];
        break;
        
      case 'resolved':
        events = mockCitizenReports.filter(r => r.status === 'resolved').map(report => ({
          id: report.id,
          type: report.subcategory,
          title: report.title + ' (Resuelto)',
          location: report.reportedBy || 'Ubicación reportada',
          timestamp: new Date(report.timestamp).toLocaleDateString('es-MX', { 
            hour: '2-digit', minute: '2-digit' 
          }),
          severity: 'low',
          status: 'resolved',
          coordinates: report.position,
          description: report.description + ' - Problema solucionado.',
          distance: Math.round(Math.random() * 5 * 10) / 10
        }));
        break;
        
      default:
        events = [];
    }
    
    return {
      success: true,
      data: events,
      timestamp: new Date().toISOString()
    };
  }
}

// Instancia singleton
export const alteaApi = AlteaApiService.getInstance();