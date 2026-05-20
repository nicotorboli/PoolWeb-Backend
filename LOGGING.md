# Sistema de logs y monitoreo

## Capas del sistema

```
┌────────────────────────────────────────────────────────────┐
│                    Tu app Spring Boot                      │
│                                                            │
│   logback-spring.xml                                       │
│   ├── RequestLoggingFilter (HTTP request/response)         │
│   ├── GlobalExceptionHandler (errores capturados)          │
│   └── Loggers de tus services                              │
│                          │                                 │
└──────────────────────────┼─────────────────────────────────┘
                           │
            ┌──────────────┴────────────────┐
            │                               │
            ▼                               ▼
   ┌─────────────────┐           ┌──────────────────┐
   │  Render Logs    │           │     Sentry       │
   │ (todos los logs │           │ (solo errores,   │
   │  como JSON)     │           │  con alertas)    │
   └─────────────────┘           └──────────────────┘
```

---

## 1️⃣ Render: logs en vivo

Render captura **todo lo que tu app escribe a stdout/stderr**. En prod, los logs salen en **JSON estructurado** así Render puede filtrarlos por campo.

**Para ver los logs:**
1. Dashboard de Render → tu servicio → **Logs**
2. Podés filtrar por texto o por campos del JSON

**Cada request HTTP genera una línea como:**
```json
{
  "@timestamp": "2026-05-20T03:14:22.123Z",
  "level": "INFO",
  "logger_name": "HTTP",
  "message": "POST /eventos -> 201 (47ms)",
  "service": "pollbackend",
  "requestId": "a3f9c2d1",
  "method": "POST",
  "path": "/eventos",
  "status": "201",
  "durationMs": "47"
}
```

**Filtros útiles en Render:**
- `level:"ERROR"` → solo errores
- `status:"500"` → solo respuestas 500
- `path:"/eventos/12/votar"` → todos los logs de ese endpoint
- `requestId:"a3f9c2d1"` → todo lo que pasó en un request específico

---

## 2️⃣ Sentry: tracking de errores con alertas

Sentry te avisa por mail/Slack cuando algo explota en prod, agrupa errores similares, te muestra stack trace, contexto del request, y cuántos usuarios afectó.

### Setup (5 minutos)

1. Crear cuenta gratis en [sentry.io](https://sentry.io) (5k errores/mes, suficiente para empezar)
2. Crear un nuevo proyecto → **Java → Spring Boot**
3. Copiar el **DSN** que te muestra (algo tipo `https://abc123@o123.ingest.sentry.io/456789`)
4. En Render → Environment → agregar:
   ```
   SENTRY_DSN = https://abc123@o123.ingest.sentry.io/456789
   SENTRY_ENVIRONMENT = production
   ```
5. Redeploy

**Listo.** A partir de ahí:
- Cualquier `ERROR` en logs se envía a Sentry automáticamente
- Las excepciones no manejadas en controllers también
- En el dashboard de Sentry vas a ver el stack trace, el request que falló, qué usuario, etc.

### Configurar alertas

Sentry → Settings → Alerts → New Alert
- Trigger: "When an issue is first seen"
- Action: enviar mail (o webhook a Slack/Discord)

Así te enterás apenas pasa algo en prod, sin tener que revisar logs.

---

## 3️⃣ MDC: trazabilidad por request

El `RequestLoggingFilter` agrega contexto al MDC (Mapped Diagnostic Context) de cada request:
- `requestId`: ID único de 8 caracteres (para correlacionar logs del mismo request)
- `method`, `path`, `status`, `durationMs`

**Esto significa que si dentro de un endpoint llamás:**
```java
log.info("Procesando voto");
```

Va a aparecer en los logs con `requestId`, `path`, etc. automáticamente. Eso te permite seguir el flujo completo de un request.

---

## 4️⃣ Cuándo loguear qué

| Nivel | Cuándo usarlo | Ejemplo |
|-------|--------------|---------|
| `LOG.debug(...)` | Detalle de desarrollo, no en prod | "Voto procesado para pollId=10" |
| `LOG.info(...)` | Eventos importantes del negocio | "Evento creado: id=5" |
| `LOG.warn(...)` | Algo raro pero no roto | "Votante intentó votar 2 veces" |
| `LOG.error(...)` | **Algo se rompió** → va a Sentry | "Falla al guardar voto" |

**Regla:** si un `ERROR` no necesita atención humana, es un `WARN`.

---

## 5️⃣ Local vs Producción

**Local** (profile `local`):
- Logs legibles con colores, formato `HH:mm:ss.SSS LEVEL logger : mensaje`
- No envía a Sentry

**Producción** (cualquier otro profile):
- Logs en JSON estructurado
- Errores van a Sentry
- Silencia warnings ruidosos de Hibernate

---

## Tips

- Para debug rápido en prod, levantá un log de `INFO` a `DEBUG` temporalmente:
  ```
  LOGGING_LEVEL_ORG_POLL_SERVICES=DEBUG
  ```
  en env vars de Render. No necesitás redeploy, Spring Boot lo agarra al reiniciar.

- Si querés agregar contexto custom al MDC dentro de un service:
  ```java
  MDC.put("pollId", pollId.toString());
  // tu lógica
  MDC.remove("pollId");
  ```
