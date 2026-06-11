# App Publicidad Vehicular — El Salvador

Plataforma que conecta anunciantes con conductores de Uber/InDriver que llevan publicidad en su vehículo y reciben pago por km recorrido.

## Stack tecnológico ($0)
- **App móvil**: React Native + Expo (iOS y Android)
- **Backend**: Node.js + Express desplegado en Render (free tier)
- **Base de datos**: PostgreSQL via Supabase (free tier)
- **Mapas / GPS**: Leaflet.js + OpenStreetMap (gratis, sin API key) + expo-location para GPS nativo
- **Notificaciones**: Firebase Cloud Messaging
- **Panel web admin**: React.js + TailwindCSS desplegado en Vercel
- **Analytics**: PostHog (free tier)
- **Pagos**: Stripe (sin costo fijo, solo % por transacción)

## Partes del sistema
1. **App del conductor** (React Native): tracking GPS, dashboard de km y ganancias, historial de pagos
2. **Portal del anunciante** (React.js + Vercel): crear campañas, mapa en tiempo real, reportes
3. **Panel admin interno** (React.js + Vercel): gestión de campañas, conductores, pagos

## Skills de diseño activos (Taste Skill)
Aplica automáticamente según el contexto:

- **Panel web del anunciante y admin** → usa las reglas de `minimalist-ui` + `high-end-visual-design`:
  - Diseño limpio, tipografía clara, paleta de colores consistente (azul primario #1a56db)
  - Tablas y dashboards con jerarquía visual clara
  - Dark mode cuando sea apropiado
  - Sin elementos decorativos innecesarios

- **App móvil del conductor** (React Native) → aplica estas reglas:
  - UI nativa, clara y legible — el conductor la usa mientras maneja
  - Textos grandes, botones prominentes, mínima fricción
  - Paleta reducida: azul primario + blanco + verde para ganancias
  - Sin animaciones pesadas que afecten rendimiento

- **Cualquier componente nuevo** → siempre:
  - Código completo, sin truncar (full-output-enforcement)
  - Español en toda la UI visible al usuario
  - Mobile-first

## Identidad visual (brandkit)
- **Color primario**: #1a56db (azul)
- **Color oscuro**: #1e429f
- **Acento**: #f59e0b (ámbar/dorado)
- **Éxito / ganancias**: #059669 (verde)
- **Tipografía**: Inter (sans-serif)
- **Tono**: profesional, confiable, moderno — sin jerga técnica en la UI

## Contexto de negocio
- Mercado: El Salvador (San Salvador principalmente)
- Usuarios conductores: usan Android, conexión móvil, no son técnicos
- Usuarios anunciantes: dueños de negocios o encargados de marketing de PYMES
- Precio referencia competencia: valla estática JCDecaux San Salvador = $960/mes
- Nuestros precios: Básico $250 · Estándar $650 · Premium $1,200

## Reglas de desarrollo
- No agregar dependencias de pago innecesarias — mantener stack $0
- No usar Google Maps (requiere tarjeta); no usar Mapbox (requiere tarjeta); usar Leaflet + OpenStreetMap
- No usar Railway (cobra); no usar Fly.io (pide tarjeta en cuentas nuevas); usar Render para backend
- Render free tier duerme tras 15 min — mantener activo con UptimeRobot (ping gratuito cada 5 min)
- Todo el código nuevo debe funcionar en el tier gratuito de cada servicio
- Preferir librerías con licencia MIT o Apache 2.0
