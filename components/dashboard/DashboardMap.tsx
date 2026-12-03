"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { gsap } from "gsap";
import useGsapEntrance from "@/hooks/useGsapEntrance";

type DashboardMapProps = {
  variant: "admin" | "user";
};

type Action = {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: "person" | "chart" | "robot";
  tone: "panel" | "orange";
  external?: boolean;
};

const userActions: Action[] = [
  {
    id: "request",
    title: "Registrar solicitud",
    description: "Elige el tipo de atención que necesitas.",
    href: "/solicitud",
    icon: "person",
    tone: "panel",
  },
  {
    id: "uvinauta",
    title: "Uvinauta",
    description: "Resuelve tus dudas con el asistente virtual.",
    href: "https://www.uniajc.edu.co/uvinauta/",
    icon: "robot",
    tone: "orange",
    external: true,
  },
];

const adminActions: Action[] = [
  {
    id: "attendance",
    title: "Registrar asistencia",
    description: "Inicia el registro de asistencia.",
    href: "/asistencia",
    icon: "person",
    tone: "orange",
  },
];

function ActionIcon({ type }: { type: Action["icon"] }) {
  if (type === "person") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M3.5 19c.5-3 2.3-4.5 5.5-4.5 1.4 0 2.6.3 3.5 1M15 16l2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "chart") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <rect x="3" y="12" width="4" height="9" rx="1" />
        <rect x="10" y="5" width="4" height="16" rx="1" />
        <rect x="17" y="9" width="4" height="12" rx="1" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
      <rect x="4" y="7" width="16" height="12" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 12h.01M15 12h.01M9 16h6M12 4v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="3" r="1" fill="currentColor" />
    </svg>
  );
}

function animateCard(element: HTMLAnchorElement, entering: boolean) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  gsap.to(element, {
    y: entering ? -5 : 0,
    scale: entering ? 1.01 : 1,
    duration: 0.2,
    ease: "power2.out",
    overwrite: "auto",
  });
}

function ActionLink({
  action,
  className,
  children,
}: {
  action: Action;
  className: string;
  children: ReactNode;
}) {
  const motionProps = {
    onPointerEnter: (event: React.PointerEvent<HTMLAnchorElement>) =>
      animateCard(event.currentTarget, true),
    onPointerLeave: (event: React.PointerEvent<HTMLAnchorElement>) =>
      animateCard(event.currentTarget, false),
    onFocus: (event: React.FocusEvent<HTMLAnchorElement>) =>
      animateCard(event.currentTarget, true),
    onBlur: (event: React.FocusEvent<HTMLAnchorElement>) =>
      animateCard(event.currentTarget, false),
  };

  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noreferrer"
        className={className}
        data-gsap-reveal
        {...motionProps}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={action.href} className={className} data-gsap-reveal {...motionProps}>
      {children}
    </Link>
  );
}

function UviMark() {
  return (
    <a
      href="https://www.uniajc.edu.co/uniajc-virtual/"
      target="_blank"
      rel="noreferrer"
      aria-label="Abrir UVI - Uniajc Virtual en una nueva pestaña"
      data-gsap-reveal
      onPointerEnter={(event) => animateCard(event.currentTarget, true)}
      onPointerLeave={(event) => animateCard(event.currentTarget, false)}
      onFocus={(event) => animateCard(event.currentTarget, true)}
      onBlur={(event) => animateCard(event.currentTarget, false)}
      className="mx-auto flex aspect-square w-full max-w-[196px] items-center justify-center rounded-full bg-marca px-4 text-white outline-none focus-visible:ring-2 focus-visible:ring-menta sm:max-w-[210px]"
    >
      <span className="text-[38px] font-black tracking-tight sm:text-[42px]">UVI</span>
      <span aria-hidden="true" className="mx-3 h-12 border-l border-white/80" />
      <span className="text-[10px] font-semibold italic leading-[1.1]">
        UNIAJC
        <br />
        VIRTUAL
      </span>
    </a>
  );
}

function ActionCard({ action }: { action: Action }) {
  const isOrange = action.tone === "orange";

  return (
    <ActionLink
      action={action}
      className={`group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-menta ${
        isOrange
          ? "border-naranja bg-naranja text-white"
          : "border-white/10 bg-panel text-white hover:border-white/25"
      }`}
    >
      <span
        className={`grid size-11 place-items-center rounded-xl ${
          isOrange ? "bg-naranja-claro text-camara" : "bg-verde text-white"
        }`}
      >
        <ActionIcon type={action.icon} />
      </span>
      <span>
        <span className="block text-sm font-bold">{action.title}</span>
        <span className={`mt-2 block max-w-[18rem] text-xs leading-5 ${isOrange ? "text-white/90" : "text-texto"}`}>
          {action.description}
        </span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="absolute bottom-5 right-5 size-5 opacity-0 transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80"
      >
        <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ActionLink>
  );
}

export default function DashboardMap({ variant }: DashboardMapProps) {
  const scope = useGsapEntrance<HTMLElement>();
  const isAdmin = variant === "admin";
  const actions = isAdmin ? adminActions : userActions;

  return (
    <main ref={scope} className="min-h-svh bg-bg px-5 py-6 text-titulo sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[900px]">
        <header data-gsap-reveal className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-semibold text-menta">
              {isAdmin ? "Hola, equipo administrativo" : "Hola"}
            </p>
            <h1 className="max-w-[34rem] text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              Bienvenido al espacio de atención
            </h1>
          </div>
          <span className="shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-naranja-claro">
            DEMO
          </span>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_230px]">
          <section aria-label={isAdmin ? "Acciones administrativas" : "Acciones para estudiantes"}>
            <p data-gsap-reveal className="mb-3 text-[11px] font-bold tracking-[0.16em] text-texto">
              ACCESOS RÁPIDOS
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {actions.map((action) => (
                <ActionCard key={action.id} action={action} />
              ))}
              {isAdmin && (
                <article
                  data-gsap-reveal
                  className="flex min-h-[190px] flex-col justify-between rounded-2xl border border-white/10 bg-panel p-5"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-white/15 text-white">
                    <ActionIcon type="chart" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">Dashboard</span>
                    <span className="mt-2 block text-xs text-texto">Consulta de actividad</span>
                  </span>
                </article>
              )}
            </div>
          </section>

          <aside data-gsap-reveal className="flex items-center justify-center">
            <UviMark />
          </aside>
        </div>

        <p data-gsap-reveal className="mt-8 text-center text-xs leading-5 text-texto">
          Demostración visual: no se validó la identidad ni se consultó SmartCampus.
        </p>
        <div data-gsap-reveal className="mt-3 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-white/80 underline decoration-white/35 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-menta"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
