"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { revealStep } from "@/lib/motion";

type StepViewProps = {
  title: string;
  titleId?: string;
  children?: ReactNode;
  /** Acción principal: fija abajo en celular, al pie de la tarjeta en pantallas grandes. */
  footer?: ReactNode;
  center?: boolean;
  /** Contenido sobre el título (p. ej. la etiqueta de sede o un ícono de resultado). */
  before?: ReactNode;
  /** 1 = avanzar (entra desde la derecha), -1 = retroceder (entra desde la izquierda). */
  direction?: 1 | -1;
};

/**
 * Contenedor de cada pantalla. Se monta con key = paso, así cada pantalla:
 * vuelve el scroll arriba, mueve el foco al título (lectores de pantalla) y se anima.
 */
export default function StepView({
  title,
  titleId = "step-title",
  children,
  footer,
  center = false,
  before,
  direction = 1,
}: StepViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    node.closest("[data-scroll-root]")?.scrollTo({ top: 0 });
    const tween = revealStep(node, direction);
    heading.current?.focus({ preventScroll: true });
    return () => {
      tween.kill();
    };
    // La dirección se fija al montar: cada paso es un montaje nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="flex min-h-full flex-1 flex-col">
      <div
        className={`flex flex-col gap-6 px-6 pt-5 pb-6 sm:px-8 lg:px-10 lg:pt-7 lg:gap-7 ${center ? "flex-1 items-center justify-center text-center" : ""}`}
      >
        {before && <div data-gsap-reveal>{before}</div>}
        <h1
          id={titleId}
          ref={heading}
          tabIndex={-1}
          data-gsap-reveal
          className="text-[clamp(1.75rem,7.5vw,2.125rem)] leading-[1.12] lg:text-[2.5rem] font-bold tracking-tight text-balance text-titulo outline-none"
        >
          {title}
        </h1>
        {children}
      </div>
      {footer && (
        <div
          data-gsap-reveal
          className="sticky bottom-0 mt-auto bg-linear-to-t from-bg from-70% to-bg/0 px-6 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:from-card sm:to-card/0 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10"
        >
          {footer}
        </div>
      )}
    </div>
  );
}
