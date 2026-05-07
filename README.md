# 📅 Calendario de Reservas · Booking.com

Integración iCal de Booking.com con backend proxy y frontend visual.

---

## 🚀 Inicio rápido

### 1. Backend (Node.js)

```bash
cd backend
npm install
npm start
```

El servidor arranca en **http://localhost:3001**

### 2. Frontend

Abrí `frontend/index.html` directamente en el navegador.  
(O servilo con cualquier servidor estático, ej: `npx serve frontend`)

---

## 📡 Endpoints del Backend

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/events` | Reservas parseadas en JSON |
| GET | `/api/raw` | iCal crudo de Booking |
| GET | `/api/health` | Health check |

### Ejemplo de respuesta `/api/events`
```json
{
  "success": true,
  "count": 12,
  "events": [
    {
      "uid": "abc123@booking.com",
      "summary": "Reserva BOOKING.COM",
      "start": "2025-06-15",
      "end": "2025-06-18",
      "status": "CONFIRMED",
      "description": "...",
      "location": "..."
    }
  ]
}
```

---

## 🔧 Configuración

### Cambiar la URL del iCal
En `backend/server.js`, línea 7:
```js
const ICAL_URL = 'https://ical.booking.com/v1/export?t=TU_TOKEN';
```

### Cambiar la URL del backend en el frontend
En `frontend/index.html`, línea del script:
```js
const BACKEND_URL = 'http://localhost:3001';
```

---

## 🌐 Despliegue en producción

### Backend (Railway / Render / VPS)
```bash
npm start  # usa la variable PORT del entorno automáticamente
```

### Frontend
- Subilo a **Netlify**, **Vercel**, **GitHub Pages**, o cualquier hosting estático
- Actualizá `BACKEND_URL` con la URL pública de tu backend

### CORS en producción
El backend acepta todas las origenes por defecto. En producción podés restringirlo:
```js
app.use(cors({ origin: 'https://tu-dominio.com' }));
```

---

## 📋 Funcionalidades

- ✅ Calendario mensual navegable
- ✅ Días reservados resaltados visualmente
- ✅ Indicadores de check-in y check-out
- ✅ Lista de todas las reservas ordenadas por fecha
- ✅ Panel de detalle al hacer click
- ✅ Estadísticas: total, este mes, próximas, noches
- ✅ Botón de sincronización manual
- ✅ Parsing completo del iCal (fechas, descripción, UID, status)
