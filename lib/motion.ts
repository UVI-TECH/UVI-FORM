import { gsap } from "gsap";

/**
 * Sistema de movimiento único de la app: mismas duraciones, curvas y distancias en
 * todas las pantallas. Respeta prefers-reduced-motion (solo fundidos cortos).
 */
export const motion = {
  ease: "power3.out",
  duration: 0.5,
  stagger: 0.045,
  /** Desplazamiento horizontal de entrada según la dirección del paso. */
  shift: 28,
  /** Pausa para ver la opción marcada antes de avanzar. */
  selectDelayMs: 180,
} as const;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Revela los elementos [data-gsap-reveal] de un contenedor. direction: 1 avanza, -1 retrocede. */
export function revealStep(root: HTMLElement, direction: 1 | -1) {
  const items = root.querySelectorAll<HTMLElement>("[data-gsap-reveal]");
  // Se animan solo opacidad y posición (no visibility): así el título puede recibir el foco
  // en el mismo frame y los lectores de pantalla anuncian la pregunta de inmediato.
  gsap.set(items, { opacity: 0 });
  items.forEach((item) => item.setAttribute("data-revealed", ""));

  if (prefersReducedMotion()) {
    return gsap.to(items, { opacity: 1, duration: 0.2, clearProps: "opacity" });
  }

  return gsap.fromTo(
    items,
    { opacity: 0, x: motion.shift * direction },
    {
      opacity: 1,
      x: 0,
      duration: motion.duration,
      stagger: motion.stagger,
      ease: motion.ease,
      clearProps: "transform,opacity",
    },
  );
}

/** Vibración leve de los campos con error (feedback, no castigo). */
export function shakeInvalid(root: ParentNode = document) {
  if (prefersReducedMotion()) return;
  requestAnimationFrame(() => {
    const targets = root.querySelectorAll('[aria-invalid="true"]');
    if (targets.length === 0) return;
    gsap.fromTo(
      targets,
      { x: 0 },
      { keyframes: { x: [-6, 6, -4, 4, -2, 0] }, duration: 0.42, ease: "power1.out", clearProps: "transform" },
    );
  });
}

/** Pequeño "pop" al elegir una opción (caritas). */
export function pop(target: Element) {
  if (prefersReducedMotion()) return;
  gsap.fromTo(target, { scale: 1 }, { keyframes: { scale: [1, 1.14, 1] }, duration: 0.36, ease: "power2.out" });
}
