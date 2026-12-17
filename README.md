# Red ALTEA

**¿Qué está pasando cerca de mi calle?** Red ALTEA es un proyecto académico que reúne en un mapa tres fuentes de información de una colonia. Hay lecturas simuladas de sensores, reportes vecinales y solicitudes de ayuda.

## Una lluvia vista desde el mapa

Una lectura de nivel de agua puede indicar que hay riesgo de inundación. Un vecino puede reportar un árbol caído en otra calle y alguien más ofrecer transporte. Cada aviso responde una pregunta diferente, aunque los tres aparezcan durante la misma lluvia.

Para explorar la demo, selecciona una zona de prueba y cambia el radio de búsqueda. Compara qué avisos quedan visibles y abre la ficha de un nodo. Las [lecturas y reportes de ejemplo](src/services/api.ts) permiten recorrer ese escenario sin conectar hardware.

## Del evento a la pantalla

| Parte del proyecto | Qué resuelve |
| --- | --- |
| [Servicios de datos](src/services/api.ts) | Calculan la distancia a cada evento y filtran por radio en kilómetros. |
| [Mapa](src/components/MapView.tsx) y [selector de radio](src/components/RadiusSelector.tsx) | Permiten acotar la consulta a una zona. |
| [Mapa LoRa](src/components/LoRaMapView.tsx) y [ficha del nodo](src/components/LoRaNodeCard.tsx) | Muestran el estado de los sensores simulados por separado de los reportes ciudadanos. |
| [Panel de administración](src/app/admin/AdminPage.tsx) | Reúne los reportes que esperan revisión. |

## Desarrollo local

La aplicación usa Next.js y TypeScript. Copia [.env.example](.env.example) a `.env.local` para configurar las integraciones que quieras probar.

```sh
npm ci
npm run dev
```

Trabaja con ubicaciones ficticias. La verificación de identidad es experimental. Evita introducir documentos, teléfonos o fotografías reales. Los eventos de demostración no representan una red de alertas en funcionamiento.

<details>
<summary>English overview</summary>

An academic neighborhood map that brings simulated flood sensors, resident reports and requests for help into one view. Change the search radius to explore the sample events. Use fictional data throughout the prototype, including the experimental identity flow.

</details>
