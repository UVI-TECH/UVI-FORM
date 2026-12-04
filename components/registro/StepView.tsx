"use client";

import { useEffect, useRef, type ReactNode } from "react";
import useGsapEntrance from "@/hooks/useGsapEntrance";

type StepViewProps = {
  title: string;
  titleId?: string;
  children: ReactNode;
  center?: boolean;
  /** Contenido sobre el título (p. ej. la etiqueta de sede). */
  before?: ReactNode;
};

/**
 * Contenedor de cada pantalla: anima la entrada y mueve el foco al título
 * para que los lectores de pantalla anuncien la nueva pregunta.
 * Se monta con key = paso, así cada pantalla se anima de nuevo.
 */
export default function StepView({ title, titleId = "step-title", children, center = false, before }: StepViewProps) {
  const scope = useGsapEntrance<HTMLDivElement>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      ref={scope}
      className={`flex flex-col gap-6 px-6 pt-6 pb-8 ${center ? "items-center pt-24 text-center" : ""}`}
    >
      {before && <div data-gsap-reveal>{before}</div>}
      <h1
        id={titleId}
        ref={heading}
        tabIndex={-1}
        data-gsap-reveal
        className="text-3xl leading-9 font-bold text-titulo outline-none"
      >
        {title}
      </h1>
      {children}
    </div>
  );
}
