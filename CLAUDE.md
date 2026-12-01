# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

UVI-FORM: front-end de formularios para **UVI · Universal Vida Integral** (público universitario colombiano). Todo el texto de UI va en español (`<html lang="es">`). Repo: `UVI-TECH/UVI-FORM`; se trabaja en ramas personales (`abel-dev`, `ian-dev`) que se integran a `main` vía PR.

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

## Stack

- **Next.js 16.4 (App Router) + React 19.3 + TypeScript strict.** Las APIs difieren de versiones anteriores: consultar `node_modules/next/dist/docs/` antes de usar cualquier API de Next (ver AGENTS.md).
- `next.config.ts` activa `cacheComponents`, `partialPrefetching` y `experimental.agentFeedback`. Con `cacheComponents`, el acceso a datos dinámicos en Server Components necesita `<Suspense>` / `"use cache"`.
- Tipos globales de Next como `LayoutProps<"/">` / `PageProps` se usan sin importar.
- Alias de import: `@/*` → raíz del repo.

## Estilos: Tailwind v4

- Tailwind se procesa con el loader `@tailwindcss/turbopack` declarado en `turbopack.rules` de `next.config.ts` (no hay `postcss.config`). No añadir SCSS ni CSS-in-JS.
- Los tokens de diseño viven en `@theme` dentro de `app/globals.css`; cada `--color-*` genera utilidades (`bg-bg`, `bg-input`, `bg-boton`, `text-titulo`, `text-texto`). Agregar colores nuevos ahí en vez de usar hex sueltos en los componentes.
- La fuente es Inter variable, cargada con `next/font/local` desde `app/fonts/inter/` en `app/layout.tsx` y expuesta como `--font-sans` (`font-sans`, ya aplicada al `body`). No usar `@import` de Google Fonts ni `@font-face` manual.
- El preflight de Tailwind reemplaza a normalize.css. Para efectos decorativos que no encajen en utilidades, usar un `*.module.css` junto al componente importado como `import styles from "./X.module.css"`.

## Arquitectura

- `app/layout.tsx`: layout raíz (fuente, metadata, `body` centrado con grid sobre `bg-bg`).
- `app/page.tsx` (`/`): renderiza `components/home/HomeMap.tsx`, el formulario de inicio (cédula + rol universitario). Es Server Component; el formulario aún no tiene `action` ni backend.
- Componentes por pantalla en `components/<sección>/`. Logo de marca en `public/images/svg/UviLogo.svg`.
- No hay API routes ni variables de entorno todavía.
