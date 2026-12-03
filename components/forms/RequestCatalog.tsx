"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useGsapEntrance from "@/hooks/useGsapEntrance";
import { requestTypes } from "@/lib/request-types";

const PAGE_SIZE = 3;

export default function RequestCatalog() {
  const scope = useGsapEntrance<HTMLElement>();
  const listRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(
    Math.min(PAGE_SIZE, requestTypes.length),
  );

  useEffect(() => {
    const root = listRef.current;
    const sentinel = sentinelRef.current;

    if (
      !root ||
      !sentinel ||
      visibleCount >= requestTypes.length ||
      !("IntersectionObserver" in window)
    ) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((count) => Math.min(count + PAGE_SIZE, requestTypes.length));
        }
      },
      { root, rootMargin: "0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [visibleCount]);

  useEffect(() => {
    const root = listRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const cards = root.querySelectorAll<HTMLElement>("[data-request-card]");
    const context = gsap.context(() => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 28, opacity: 0.35, filter: "blur(10px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            ease: "none",
            scrollTrigger: {
              trigger: card,
              scroller: root,
              start: "top 100%",
              end: "top 62%",
              scrub: 0.4,
            },
          },
        );
      });
    }, root);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, [visibleCount]);

  return (
    <main ref={scope} className="h-svh overflow-hidden bg-bg px-5 py-5 text-titulo sm:px-8 sm:py-8">
      <div className="mx-auto flex h-full max-w-[920px] flex-col">
        <Link
          data-gsap-reveal
          href="/usuario"
          className="mb-6 inline-flex shrink-0 items-center gap-2 text-sm text-texto transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-menta"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
            <path d="M19 12H5m6 6-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver
        </Link>

        <header data-gsap-reveal className="mb-5 shrink-0">
          <p className="mb-2 text-sm font-semibold text-menta">Hola</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Bienvenido al espacio de atención</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-texto">
            Selecciona el tipo de formulario que necesitas. La lista se organiza automáticamente según las opciones disponibles.
          </p>
        </header>

        <div data-gsap-reveal className="mb-3 flex shrink-0 items-center justify-between gap-4">
          <h2 className="text-xs font-bold tracking-[0.16em] text-texto">TIPO DE FORMULARIO</h2>
          <span className="rounded-full bg-panel px-3 py-1 text-xs text-texto">
            {requestTypes.length} opciones
          </span>
        </div>

        {requestTypes.length > 0 ? (
          <section
            ref={listRef}
            aria-label="Tipos de formulario"
            className="scrollbar-hidden min-h-0 max-h-[470px] flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1"
          >
            {requestTypes.slice(0, visibleCount).map((requestType) => (
              <Link
                key={requestType.id}
                href={`/solicitud/${requestType.id}`}
                data-request-card
                className="group block rounded-2xl border border-white/10 bg-panel p-4 text-white shadow-sm outline-none transition-colors hover:border-menta/50 hover:bg-panel/90 focus-visible:ring-2 focus-visible:ring-menta sm:p-5"
              >
                <span className="mb-5 grid size-9 place-items-center rounded-xl bg-menta/15 text-menta transition-colors group-hover:bg-menta group-hover:text-menta-ink">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
                    <path
                      d="M7 4h10a2 2 0 0 1 2 2v14l-7-3-7 3V6a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <path d="M9 8h6M9 11h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="block text-base font-semibold leading-6">{requestType.title}</span>
                <span className="mt-2 block text-sm leading-5 text-texto">{requestType.description}</span>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-menta">
                  Abrir formulario
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
                    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
            ))}
            {visibleCount < requestTypes.length && (
              <>
                <div
                  ref={sentinelRef}
                  aria-live="polite"
                  className="py-2 text-center text-xs text-texto"
                >
                  Mostrando {visibleCount} de {requestTypes.length} opciones
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((count) => Math.min(count + PAGE_SIZE, requestTypes.length))
                  }
                  className="mb-2 w-full rounded-xl border border-white/15 py-2 text-xs font-semibold text-menta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta"
                >
                  Cargar más opciones
                </button>
              </>
            )}
          </section>
        ) : (
          <p className="min-h-0 flex-1 rounded-2xl border border-white/10 bg-panel p-6 text-sm text-texto">
            En este momento no hay formularios disponibles.
          </p>
        )}

        <p data-gsap-reveal className="shrink-0 pt-3 text-center text-xs leading-5 text-texto">
          Modo demostración: estos formularios no envían ni guardan información.
        </p>
      </div>
    </main>
  );
}
