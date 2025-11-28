// Tipos base
export interface BaseEvent {
  id: string;
  position: [number, number]; // [lat, lng]
  title: string;
  description: string;
  timestamp: string; // ISO string
  status: 'active' | 'resolved' | 'pending';
  reportedBy?: string;
  contactInfo?: string;
}

// Tipos específicos para alertas de sensores
export interface SensorAlert extends BaseEvent {
  type: 'alert';
  sensorId: string;
  sensorType: 'flood' | 'earthquake' | 'fire' | 'air_quality';
  severity: 'low' | 'medium' | 'high' | 'critical';
  currentReading: number;
  threshold: number;
  unit: string;
  automaticAlert: boolean;
}

// Tipos para reportes ciudadanos
export interface CitizenReport extends BaseEvent {
  type: 'report';
  category: 'infrastructure' | 'environment' | 'security' | 'public_services' | 'other';
  subcategory: string; // 'fallen_tree', 'pothole', 'water_leak', etc.
  priority: 'low' | 'medium' | 'high' | 'urgent';
  images?: string[]; // URLs de imágenes
  verificationCount: number;
  governmentResponse?: {
    assignedTo: string;
    estimatedResolution: string;
    currentStatus: string;
  };
}

// Tipos para ayuda vecinal
export interface NeighborHelp extends BaseEvent {
  type: 'help';
  helpType: 'offer' | 'request';
  category: 'transport' | 'supplies' | 'services' | 'shelter' | 'medical' | 'other';
  details: {
    capacity?: number; // Para ofertas de transporte
    items?: string[]; // Para suministros
    availability?: string; // Horarios disponibles
    requirements?: string[]; // Lo que se necesita
  };
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  fulfilled: boolean;
  responses?: {
    userId: string;
    message: string;
    timestamp: string;
  }[];
}

// Union type para todos los eventos del mapa
export type MapEvent = SensorAlert | CitizenReport | NeighborHelp;

// Tipos para estadísticas del dashboard
export interface DashboardStats {
  totalEvents: number;
  activeAlerts: number;
  resolvedToday: number;
  activeHelp: number;
  sensorsOnline: number;
  responseTime: number; // en minutos
  communityParticipation: number; // porcentaje
}

// Tipos para configuración de sensores
export interface SensorConfig {
  id: string;
  name: string;
  type: SensorAlert['sensorType'];
  position: [number, number];
  isOnline: boolean;
  lastReading: {
    value: number;
    unit: string;
    timestamp: string;
  };
  thresholds: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  batteryLevel: number;
  signalStrength: number;
}

// Tipos para respuestas de API
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  timestamp: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Tipos para filtros de búsqueda
export interface MapFilters {
  types: MapEvent['type'][];
  status: BaseEvent['status'][];
  dateRange: {
    from: string;
    to: string;
  };
  severity?: SensorAlert['severity'][];
  category?: CitizenReport['category'][];
  helpType?: NeighborHelp['helpType'][];
  area?: {
    center: [number, number];
    radius: number; // en kilómetros
  };
}

// Tipos para notificaciones en tiempo real
export interface RealtimeNotification {
  id: string;
  type: 'new_alert' | 'status_update' | 'help_fulfilled' | 'government_response';
  eventId: string;
  title: string;
  message: string;
  timestamp: string;
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  actionUrl?: string;
}

// INE Validation Types for VerificaMex API
export interface IneValidationRequest {
  ine_front: string; // Base64 image
  ine_back: string; // Base64 image
  selfie: string; // Base64 image
  model: string; // Default 'D' for auto-detection
}

export interface IneOcrData {
  type: string;
  subtype: string;
  issue_country: string;
  doc_number: string;
  check_sum: string;
  first_optional: string;
  date_birth: string;
  birth_check: string;
  sex: string;
  expiration_date: string;
  nacionality: string;
  second_optional: string;
  check_digit: string;
  last_name: string;
  last_name2: string;
  spacing: string;
  first_name: string;
  first_name2: string;
}

export interface DocumentData {
  type: string;
  name: string;
  value: string;
  source: string;
}

export interface DocumentVerification {
  key: string;
  name: string;
  category: string;
  categoryCode: number;
  result: string;
  resultCode: number;
  output: string;
  inputFields: Array<{
    name: string;
    type: string;
    typeCode: number;
    value: string;
    comments: string | null;
  }>;
}

export interface IneValidationResponse {
  data: {
    object: string;
    status: boolean;
    message: string;
    dataOcr: IneOcrData;
    documentInformation: {
      documentData: DocumentData[];
      documentVerifications: DocumentVerification[];
    };
  };
  meta: {
    include: any[];
    custom: any[];
  };
}

export interface IneValidationResult {
  isValid: boolean;
  confidence: number;
  extractedData: {
    fullName: string;
    curp: string;
    dateOfBirth: string;
    expirationDate: string;
    sex: string;
    address: string;
    documentNumber: string;
  };
  verifications: {
    category: string;
    name: string;
    result: string;
    confidence: string;
  }[];
  faceMatch: {
    confidence: number;
    result: string;
  };
}

// =============================================
// AQUÍ ESTABA EL CONFLICTO - VERSIÓN CORREGIDA
// =============================================

// 1. Tipos para nodos LoRa (Solo una vez)
export interface LoRaNode {
  id: string;
  position: [number, number]; // [lat, lng]
  status: 'online' | 'offline' | 'maintenance';
  lastSeen: string; // ISO string
  batteryLevel: number; // porcentaje 0-100
  sensors: SensorConfig[]; // sensores asociados al nodo
  config: {
    threshold: number; // umbral para alertas
    interval: number; // intervalo de transmisión en minutos
  };
}

export interface LoRaNodeWithDistance extends LoRaNode {
  distance?: number; // distancia en kilómetros desde la ubicación del usuario
}

// 2. Tipos de Autenticación y Usuario (Restaurados)
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
  ineValidation?: {
    isValidated: boolean;
    validatedAt?: string;
    validationResult?: IneValidationResult;
  };
  profile?: {
    fullName: string;
    avatar?: string;
  };
  // Roles and reputation
  role?: UserRole;
  reputation?: number; // numeric score derived from validations
  validationCount?: number; // number of validations performed
  subscription?: {
    tier?: 'free' | 'vip' | 'enterprise';
    expiresAt?: string;
  };
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: string;
}

export interface LoginRequest {
  phoneNumber: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export interface PhoneVerificationRequest {
  phoneNumber: string;
  verificationCode: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
  requiresVerification?: boolean;
  verificationSent?: boolean;
}

export type RegistrationStep = 
  | 'personal-info' 
  | 'phone-number' 
  | 'phone-verification' 
  | 'password' 
  | 'completed';

export interface RegistrationState {
  step: RegistrationStep;
  data: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    phoneNumber: string;
    verificationCode: string;
    password: string;
    confirmPassword: string;
  };
  errors: Record<string, string>;
}

// Roles and permissions
export enum UserRole {
  Citizen = 'citizen',
  VIP = 'vip',
  SuperCitizen = 'super_citizen',
  Provider = 'provider',
  Enterprise = 'enterprise',
}