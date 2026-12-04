import type { ReactNode } from "react";

type AppShellProps = {
  /** Barra superior fija (progreso); no se desplaza con el contenido. */
  header?: ReactNode;
  children: ReactNode;
};

/**
 * Contenedor responsive de todas las pantallas.
 * - Celular: ocupa toda la pantalla (dvh), el contenido se desplaza y el botón principal
 *   queda fijo abajo, en la zona del pulgar.
 * - Tablet / escritorio: tarjeta centrada de alto fijo (no "salta" entre pasos) sobre el fondo con brillo.
 */
export default function AppShell({ header, children }: AppShellProps) {
  return (
    <>
      <div aria-hidden="true" className="app-backdrop" />
      <div className="relative z-10 flex min-h-dvh flex-col items-center sm:justify-center sm:px-6 sm:py-8">
        <p className="mb-4 hidden w-full max-w-[480px] items-center lg:mb-5 lg:max-w-[540px] lg:text-base xl:max-w-[600px] gap-2 px-1 text-sm font-semibold tracking-tight text-titulo sm:flex">
          <span className="grid size-7 place-items-center rounded-lg bg-menta text-[11px] font-black text-menta-ink">
            UVI
          </span>
          Forms
          <span className="font-normal text-texto">· UNIAJC Virtual</span>
        </p>
        <div className="flex h-dvh w-full flex-col overflow-hidden sm:h-[min(800px,calc(100dvh-7rem))] sm:max-w-[480px] sm:rounded-[28px] lg:h-[min(860px,calc(100dvh-8rem))] lg:max-w-[540px] lg:rounded-[32px] xl:h-[min(900px,calc(100dvh-8rem))] xl:max-w-[600px] sm:border sm:border-white/[0.07] sm:bg-card sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]">
          {header ? (
            <div className="shrink-0 pt-[env(safe-area-inset-top)] sm:pt-2">{header}</div>
          ) : (
            <div aria-hidden="true" className="h-[max(1.5rem,env(safe-area-inset-top))] shrink-0 sm:h-6" />
          )}
          <div data-scroll-root className="relative flex flex-1 flex-col overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
