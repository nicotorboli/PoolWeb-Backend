# Deploy Guide

## Arquitectura

```
   ┌─────────────┐         ┌──────────────┐         ┌─────────────┐
   │   Vercel    │ ──────► │    Render    │ ──────► │  PostgreSQL │
   │  (Next.js)  │  HTTPS  │ (Spring Boot)│         │  (Render)   │
   └─────────────┘         └──────────────┘         └─────────────┘
                                  ▲
                                  │ ping cada 5 min
                          ┌───────┴──────┐
                          │ UptimeRobot  │  ← evita que Render free sleep
                          └──────────────┘
```

---

## 1️⃣ Backend en Render

### Pre-requisitos
- Cuenta en [render.com](https://render.com)
- Credenciales OAuth de Google ([Google Cloud Console](https://console.cloud.google.com/apis/credentials))

### Pasos

1. **Conectá el repo a Render**: Dashboard → "New +" → "Blueprint" → conectá tu repo GitHub.
   Render va a detectar el `render.yaml` y crear automáticamente:
   - El web service `pollbackend` (Docker)
   - La base PostgreSQL `pollbackend-db`

2. **Esperá ~5 minutos** mientras Render crea la DB y hace el primer build (Docker tarda).

3. **Configurá las env vars manuales** en el dashboard del servicio:
   - `GOOGLE_CLIENT_ID` → tu client ID de Google
   - `GOOGLE_CLIENT_SECRET` → tu client secret de Google
   - `FRONTEND_URL` → la URL de tu app en Vercel (la sabrás en el paso 2)

4. **Actualizá Google Cloud Console** — agregá como redirect URI autorizado:
   ```
   https://pollbackend.onrender.com/login/oauth2/code/google
   ```
   (reemplazá `pollbackend` por el nombre real de tu servicio en Render)

5. **Hacé un manual deploy** desde el dashboard para que tome las nuevas env vars.

6. **Verificá** que ande: `https://pollbackend.onrender.com/health` debe devolver `{"status":"ok",...}`.

---

## 2️⃣ Frontend en Vercel

### Pasos

1. **Importá el repo** en [vercel.com](https://vercel.com) → "Add New" → "Project".

2. **Configuración**:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js (auto-detectado)
   - **Build Command**: dejar el default

3. **Variables de entorno**:
   - `NEXT_PUBLIC_API_URL` → URL del backend en Render (ej: `https://pollbackend.onrender.com`)

4. **Deploy** → en ~1 minuto tenés tu app en `https://tu-proyecto.vercel.app`.

5. **Volvé a Render** y completá `FRONTEND_URL` con la URL de Vercel. Re-deploy.

---

## 3️⃣ UptimeRobot

Render free tier duerme el servicio después de 15 min sin tráfico → el primer request demora ~30s en despertar. UptimeRobot lo mantiene caliente pingeando cada 5 minutos.

### Pasos

1. Cuenta gratis en [uptimerobot.com](https://uptimerobot.com).

2. **Add New Monitor**:
   - **Type**: HTTP(s)
   - **Friendly Name**: PollBackend Health
   - **URL**: `https://pollbackend.onrender.com/health`
   - **Monitoring Interval**: 5 minutes

3. Listo. Vas a recibir mail si el backend se cae, y mientras tanto se mantiene despierto.

> **Nota:** El plan free de Render da 750 horas/mes que alcanzan para mantener un servicio prendido 24/7 (730hs/mes), pero contá que si el backend duerme, el cold start hace que la primera petición tarde. UptimeRobot lo evita.

---

## Costos

| Servicio | Plan | Costo |
|----------|------|-------|
| Render Web Service | Free | $0 |
| Render PostgreSQL | Free | $0 (90 días, después hay que migrar a Neon u otro) |
| Vercel | Hobby | $0 |
| UptimeRobot | Free | $0 (50 monitores, 5 min intervalo) |
| **Total** | | **$0/mes** |

Cuando crezcas y quieras Redis para caché y mejor performance:
- Upstash Redis free tier: 10k commands/día (suficiente para uso bajo)
- O Render Redis Starter: $10/mes
