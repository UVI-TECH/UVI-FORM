# Despliegue en Vercel

## 1. Variables de entorno

En *Project → Settings → Environment Variables* (Production y Preview), las mismas de `.env.local`:

| Variable | Valor |
|---|---|
| `PA_VALIDAR_URL` | URL HTTP del flujo "UVI - Validar Documento" |
| `PA_REGISTRAR_URL` | URL HTTP del flujo "UVI - Registrar Atencion" |
| `PA_CIERRE_URL` | URL HTTP del flujo "UVI - Cerrar Turno" |
| `CIERRE_PIN` | PIN del equipo (obligatorio: sin él, `/cierre` queda bloqueado en producción) |

Son secretas: nunca con prefijo `NEXT_PUBLIC_`.

## 2. Antibots (Vercel BotID)

Ya está en el código (`instrumentation-client.ts`, `withBotId` en `next.config.ts`, `checkBotId()` en
`lib/registro/actions.ts`). Requiere que el proyecto tenga **OIDC** activado
(*Settings → Security → Secure backend access with OIDC federation*, viene activo por defecto).
Opcional: *Firewall → Bot Management → BotID → Deep Analysis* para un análisis más estricto.

En local (`pnpm dev`) BotID no actúa.

## 3. Límite de intentos por IP (Firewall de Vercel)

En serverless no hay memoria compartida, así que el límite se define como regla del firewall
(*Project → Firewall → Configure → + New Rule*):

| Regla | Condición | Límite sugerido | Acción |
|---|---|---|---|
| Registro | Request Path **equals** `/` **and** Method **equals** `POST` | 120 solicitudes / 60 s por IP | Deny (429) |
| Cierre (PIN) | Request Path **equals** `/cierre` **and** Method **equals** `POST` | 10 solicitudes / 60 s por IP | Deny (429) |

El límite de `/` es alto a propósito: en el campus muchos estudiantes comparten la misma IP pública
(Wi-Fi institucional). Cada registro hace 2 solicitudes (validar + registrar). Ajustar según el tráfico real.
La disponibilidad de reglas de *rate limit* depende del plan de Vercel.
