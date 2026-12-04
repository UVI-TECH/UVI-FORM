# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

UVI-FORM: registro de atenciones de **UVI · UNIAJC Virtual** (público universitario colombiano). Todo el texto de UI va en español (`<html lang="es">`). Repo: `UVI-TECH/UVI-FORM`; se trabaja en ramas personales (`abel-dev`, `ian-dev`) que se integran a `main` vía PR. La especificación del sistema está en `docs/flujo-sistema-uvi.pdf` (los QR que menciona ya no forman parte del alcance: solo es la página web).

Principios que guían cualquier cambio:

- **Nunca mostrar ni devolver al navegador datos personales** (nombre, correo, facultad). Smart Campus no tiene autenticación: si la página mostrara datos, cualquiera con un número de documento vería los de otra persona. Nada de "Hola, Juan".
- **Formularios mínimos**: los estudiantes casi no leen. Una pregunta por pantalla, opciones grandes que avanzan al tocar, sin subtítulos ni textos de ayuda, caritas que envían al tocar. Diseño de referencia: Figma "diseño v4 · minimal".

## Comandos

El gestor oficial es **pnpm** (fijado en `packageManager`); no usar npm/yarn ni generar `package-lock.json`.

```bash
pnpm install
pnpm dev          # servidor de desarrollo (Turbopack) en http://localhost:3000
pnpm build        # build de producción (incluye chequeo de tipos)
pnpm start        # servir el build
pnpm lint         # ESLint (flat config: next core-web-vitals + typescript)
```

No hay framework de tests configurado. Si `pnpm build` falla con errores de tipos en `.next/dev/types/validator.ts` sobre rutas que ya no existen, es caché obsoleta de `next dev`: borrar `.next/dev/types`.

Sin `.env.local` la app corre en **modo demo**: las acciones de servidor simulan Power Automate (documentos que terminan en `000` simulan "no encontrado"; el PIN de `/cierre` en desarrollo es `123456`). Variables en `.env.example`.

## Stack

- **Next.js 16.4 (App Router) + React 19.3 + TypeScript strict.** Las APIs difieren de versiones anteriores: consultar `node_modules/next/dist/docs/` antes de usar cualquier API de Next (ver AGENTS.md).
- `next.config.ts` activa `cacheComponents`, `partialPrefetching` y `experimental.agentFeedback`. Con `cacheComponents`, `useSearchParams` obliga a envolver en `<Suspense>`; el flujo lee `window.location` en efectos y usa `window.history.pushState` (integrado con el router) en su lugar.
- **Movimiento**: GSAP centralizado en `lib/motion.ts` (duraciones, curva y desplazamiento únicos; respeta `prefers-reduced-motion`). Cada pantalla marca sus elementos con `data-gsap-reveal` y `StepView` los revela con dirección (avanzar entra desde la derecha, retroceder desde la izquierda). Se anima solo opacidad/posición, nunca `visibility`, para que el foco pueda ir al título. Errores: `shakeInvalid()`; caritas: `pop()`; elección con pausa `motion.selectDelayMs` antes de avanzar.
- **Layout responsive** (`components/ui/AppShell.tsx`): en celular ocupa la pantalla (`dvh`) y la acción principal va en el `footer` de `StepView`, fijo abajo (botón con `form="<id>"` fuera del `<form>`); desde `sm` es una tarjeta centrada de alto fijo (480/540/600 px según breakpoint) con scroll interno. Probar siempre en 320, 390, 768 y escritorio.
- Alias de import: `@/*` → raíz del repo.

## Estilos: Tailwind v4

- Tailwind se procesa con el loader `@tailwindcss/turbopack` declarado en `turbopack.rules` de `next.config.ts` (no hay `postcss.config`). No añadir SCSS ni CSS-in-JS.
- Tokens en `@theme` de `app/globals.css` (`bg-bg`, `bg-panel`, `bg-input`, `bg-menta`/`text-menta-ink` para la acción principal, `text-texto`, `border-borde`, `text-error`, `bg-cara-1..5`). Agregar colores ahí, no hex sueltos.
- Inter variable con `next/font/local` (`app/fonts/inter/`), expuesta como `--font-sans`.

## Arquitectura

```
navegador ──(rol + documento + respuestas)──▶ Server Actions ──▶ Power Automate ──▶ Smart Campus / Excel
          ◀──────────── solo "encontrado" u "ok + idRegistro" ─────────────┘
```

- `/` → `components/registro/RegistrationFlow.tsx`: **un solo flujo** en cliente (no páginas por rol). Estado en `useReducer` (`flow-state.ts`); el paso se refleja en `?paso=N` para que funcione el botón atrás, nunca datos personales en la URL ni en storage. Pasos: sede (`CampusPicker`, geolocalización solo local + selector manual) + rol + documento + autorización Ley 1581 → `validarDocumento` → (no encontrado o administrativo → datos básicos) → tipo de formulario filtrado por rol → una pregunta por pantalla → caritas (si el formulario tiene calificación) → `registrar`. `?tipo=<id>` preselecciona el formulario.
- `/cierre` → `components/cierre/CierreFlow.tsx`: cierre de turno del equipo; el PIN se valida en servidor en cada envío (sin sesión).
- `/aviso-privacidad`: se abre en otra pestaña desde la casilla de autorización para no perder el progreso.
- `lib/registro/actions.ts` (`"use server"`): única puerta al backend (flujos documentados en `docs/power-automate.md`). Valida todo contra el catálogo antes de reenviar; las URL de los flujos y el PIN solo viven en variables de entorno del servidor. Antibots: Vercel BotID (`checkBotId` en cada acción, `instrumentation-client.ts`, `withBotId`); fuera de Vercel no actúa. El límite de intentos por IP es una regla del firewall de Vercel: ver `docs/despliegue-vercel.md`.
- `lib/registro/catalog.ts`: roles, sedes, formularios (construidos desde `lib/request-types.ts` + `lib/request-questions.js`, quitando `rating` que se vuelve caritas) e integrantes/salas de prueba. Para agregar un formulario o pregunta, editar `request-types.ts` / `request-questions.js`; preguntas con `options` se muestran como opciones tocables, el resto como campo de texto.
- `components/ui/`: primitivas del diseño v4 (`StepBar`, `OptionTile`, `Faces`, `Fields` con `TextField`/`TextArea`/`ConsentCheckbox`/`PrimaryButton`/`Stepper`/`ContextChip`, `Icon`). `components/registro/StepView.tsx` es el contenedor de cada pantalla (anima y mueve el foco al título).
