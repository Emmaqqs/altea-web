// Servicio de IP geolocation como fallback
export interface IPLocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
  isp?: string;
}

// API gratuita para IP geolocation
const IP_GEOLOCATION_APIS = [
  {
    name: 'ipapi.co',
    url: 'https://ipapi.co/json/',
    parser: (data: any): IPLocationData => ({
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
      accuracy: 10000, // IP location es aproximada (10km)
      city: data.city,
      region: data.region,
      country: data.country_name,
      timezone: data.timezone,
      isp: data.org
    })
  },
  {
    name: 'ipgeolocation.io',
    url: 'https://api.ipgeolocation.io/ipgeo?apiKey=free', // Free tier disponible
    parser: (data: any): IPLocationData => ({
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
      accuracy: 15000, // IP location aproximada
      city: data.city,
      region: data.state_prov,
      country: data.country_name,
      timezone: data.time_zone?.name,
      isp: data.isp
    })
  },
  {
    name: 'ip-api.com',
    url: 'http://ip-api.com/json/', // Nota: HTTP, puede no funcionar en HTTPS
    parser: (data: any): IPLocationData => ({
      latitude: data.lat,
      longitude: data.lon,
      accuracy: 12000,
      city: data.city,
      region: data.regionName,
      country: data.country,
      timezone: data.timezone,
      isp: data.isp
    })
  }
];

export async function getLocationByIP(): Promise<IPLocationData> {
  let lastError: Error | null = null;

  for (const api of IP_GEOLOCATION_APIS) {
    try {
      console.log(`🌐 Intentando IP geolocation con ${api.name}...`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
      
      const response = await fetch(api.url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Verificar que tengamos coordenadas válidas
      if (!data || typeof data !== 'object') {
        throw new Error('Respuesta inválida del servicio');
      }
      
      const location = api.parser(data);
      
      if (isNaN(location.latitude) || isNaN(location.longitude)) {
        throw new Error('Coordenadas inválidas en la respuesta');
      }
      
      // Verificar que las coordenadas estén en México (aproximadamente)
      if (location.latitude < 14 || location.latitude > 33 || 
          location.longitude < -118 || location.longitude > -86) {
        console.warn(`⚠️ Ubicación fuera de México detectada:`, location);
        // Continuar con la siguiente API en lugar de rechazar
        throw new Error('Ubicación fuera del área esperada');
      }
      
      console.log(`✅ IP geolocation exitosa con ${api.name}:`, {
        lat: location.latitude,
        lng: location.longitude,
        city: location.city,
        accuracy: location.accuracy
      });
      
      return location;
      
    } catch (error) {
      console.warn(`❌ Error con ${api.name}:`, error);
      lastError = error instanceof Error ? error : new Error('Error desconocido');
    }
  }

  // Si llegamos aquí, todas las APIs fallaron
  throw lastError || new Error('No se pudo obtener ubicación por IP');
}

// Función para convertir IP location a formato UserLocation
export function ipLocationToUserLocation(ipLocation: IPLocationData): {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
} {
  return {
    latitude: ipLocation.latitude,
    longitude: ipLocation.longitude,
    accuracy: ipLocation.accuracy,
    timestamp: Date.now()
  };
}