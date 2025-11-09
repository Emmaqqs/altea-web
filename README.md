# Red ALTEA Portal

Portal web de la Red ALTEA - Tu comunidad más conectada y segura.

## 🚀 Características

- **🗺️ Mapa en tiempo real** con datos actualizados automáticamente
- **📊 Dashboard dinámico** con estadísticas en vivo
- **⚡ Alertas de sensores** con notificaciones automáticas
- **📱 Responsive design** optimizado para móviles
- **🔄 Auto-refresh** de datos cada 30 segundos
- **📡 API simulada** lista para integración con backend real

## 🏗️ Arquitectura

### Estructura del Proyecto

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Layout principal con configuración
│   ├── page.tsx           # Página principal
│   └── globals.css        # Estilos globales
├── components/             # Componentes React reutilizables
│   ├── Navbar.tsx         # Navegación principal
│   ├── MapView.tsx        # Mapa interactivo con Leaflet
│   ├── DashboardStats.tsx # Estadísticas en tiempo real
│   └── UIComponents.tsx   # Componentes de UI básicos
├── hooks/                  # Hooks personalizados
│   └── useData.ts         # Hooks para manejo de datos
├── services/               # Servicios de API
│   └── api.ts             # Servicio principal con datos mock
└── types/                  # Definiciones TypeScript
    └── index.ts           # Tipos para toda la aplicación
```

### Tipos de Datos

#### 🚨 Alertas de Sensores (`SensorAlert`)
- Detectan inundaciones, terremotos, incendios
- Severidad: low, medium, high, critical
- Auto-actualización cada 30 segundos

#### 📋 Reportes Ciudadanos (`CitizenReport`)
- Infraestructura, medio ambiente, seguridad
- Sistema de verificación por la comunidad
- Respuesta gubernamental integrada

#### 🤝 Ayuda Vecinal (`NeighborHelp`)
- Ofertas y solicitudes de ayuda
- Categorías: transporte, suministros, servicios
- Sistema de contacto integrado

## 🛠️ Tecnologías

- **Next.js 16** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **Leaflet** - Mapas interactivos
- **React Leaflet** - Integración con React

## 🚦 Instalación y Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build

# Ejecutar en producción
npm start
```

El sitio estará disponible en:
- Local: http://localhost:3000
- Red: http://127.0.0.1:3000

## 📡 API Mock vs Real

### Datos Actuales (Mock)
Los datos están simulados en `src/services/api.ts` con:
- Ubicaciones realistas en Ciudad de México
- Datos de sensores LoRa simulados
- Reportes ciudadanos ficticios
- Sistema de ayuda vecinal funcional

### Migración a API Real
Para conectar con APIs reales, simplemente reemplaza los métodos en `AlteaApiService`:

```typescript
// Cambiar de:
async getMapEvents() {
  return mockData;
}

// A:
async getMapEvents() {
  const response = await fetch('https://api.altea.com/events');
  return response.json();
}
```

## 🔄 Funcionalidades Dinámicas

### Auto-refresh
- **Mapa**: Actualización cada 30 segundos
- **Estadísticas**: Actualización cada minuto
- **Notificaciones**: Simulación en tiempo real

### Estados de Carga
- Spinners mientras cargan los datos
- Mensajes de error con botón de reintento
- Estados vacíos informativos

### Filtros (Preparados)
- Por tipo de evento (alerta, reporte, ayuda)
- Por estado (activo, resuelto, pendiente)
- Por rango de fechas
- Por área geográfica

## 🎨 Diseño

### Paleta de Colores
- **Alertas**: Rojo (#DC2626)
- **Reportes**: Amarillo (#FACC15)
- **Ayuda**: Azul (#2563EB)
- **Principal**: Índigo (#4F46E5)

### Responsive
- Móvil: Menu hamburguesa, grid apilado
- Tablet: Layout intermedio
- Desktop: Navegación completa, grids horizontales

## 📊 Métricas Implementadas

- Total de eventos en 24h
- Alertas activas que requieren atención
- Casos resueltos del día
- Ofertas/solicitudes de ayuda activas
- Sensores online de la red LoRa
- Tiempo promedio de respuesta
- Porcentaje de participación comunitaria

## 🔮 Próximas Funcionalidades

- [ ] Panel de administrador
- [ ] Sistema de autenticación
- [ ] Notificaciones push
- [ ] Chat en tiempo real
- [ ] Reportes por voz
- [ ] Integración con WhatsApp Business
- [ ] Analytics avanzados
- [ ] Modo offline

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una branch para tu feature
3. Commit tus cambios
4. Push a la branch
5. Abre un Pull Request

## 📄 Licencia

Este proyecto fue desarrollado para el Hackaton FNDHT25.

---

**Red ALTEA** - Tecnología y comunidad trabajando juntos 🌟
