"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import useGsapEntrance from "@/hooks/useGsapEntrance";
import {
  findNearbyCampus,
  getCampusById,
  saveCampusId,
  uniajcCampuses,
  type UniajcCampus,
} from "@/lib/uniajc-campuses";

const roles = [
  { value: "estudiante", label: "Estudiante", icon: "student" },
  { value: "docente", label: "Docente", icon: "teacher" },
  { value: "administrativo", label: "Administrativo", icon: "admin" },
  { value: "egresado", label: "Egresado", icon: "alumni" },
] as const;

type UniversityRole = (typeof roles)[number]["value"];
type RoleIconType = (typeof roles)[number]["icon"];

const roleDestinations: Record<UniversityRole, string> = {
  estudiante: "/usuario",
  egresado: "/usuario",
  docente: "/administrativo",
  administrativo: "/administrativo",
};

function isUniversityRole(value: string): value is UniversityRole {
  return roles.some((role) => role.value === value);
}

function RoleIcon({ type }: { type: RoleIconType }) {
  if (type === "student") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
        <path
          d="m3 9 9-5 9 5-9 5-9-5ZM6 11v5c3.5 3 8.5 3 12 0v-5M21 9v6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "teacher") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
        <rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 21h8m-4-4v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === "admin") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
        <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
      <circle cx="12" cy="8" r="5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m9 12-1 9 4-2 4 2-1-9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomeMap() {
  const scope = useGsapEntrance<HTMLElement>();
  const [selectedRole, setSelectedRole] = useState<UniversityRole>("estudiante");
  const [selectedCampus, setSelectedCampus] = useState<UniajcCampus | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    "detected" | "not-found" | "unavailable" | "manual"
  >("unavailable");
  const [isEditingCampus, setIsEditingCampus] = useState(false);
  const manualSelection = useRef(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    if (!navigator.geolocation) {
      return () => {
        active = false;
      };
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!active || manualSelection.current) return;

        const campus = findNearbyCampus(coords.latitude, coords.longitude);
        setSelectedCampus(campus);
        setLocationStatus(campus ? "detected" : "not-found");

        saveCampusId(campus?.id ?? null);
      },
      () => {
        if (!active || manualSelection.current) return;
        setSelectedCampus(null);
        setLocationStatus("unavailable");
        saveCampusId(null);
      },
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 },
    );

    return () => {
      active = false;
    };
  }, []);

  function handleCampusChange(campusId: string) {
    const campus = getCampusById(campusId);
    manualSelection.current = Boolean(campus);
    setSelectedCampus(campus);
    setLocationStatus(campus ? "manual" : "unavailable");
    setIsEditingCampus(false);

    saveCampusId(campus?.id ?? null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const documentId = String(formData.get("documentId") ?? "");
    const role = String(formData.get("role") ?? "");

    if (!/^\d{6,10}$/.test(documentId)) {
      setErrorMessage("Ingresa un documento válido de 6 a 10 dígitos.");
      return;
    }

    if (!isUniversityRole(role)) {
      setErrorMessage("Selecciona un rol universitario válido.");
      return;
    }

    if (!selectedCampus) {
      setErrorMessage("Selecciona la sede para asociarla a tu registro.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    window.location.assign(roleDestinations[role]);
  }

  return (
    <main
      ref={scope}
      className="flex min-h-svh items-center justify-center bg-bg px-3 py-8 text-titulo sm:px-6 sm:py-12"
    >
      <section className="w-full max-w-[390px]">
        <div className="mb-12 flex gap-2" aria-label="Paso 1 de 4">
          {[0, 1, 2, 3].map((step) => (
            <span
              key={step}
              aria-hidden="true"
              data-gsap-reveal
              className={`h-1.5 flex-1 rounded-full ${step === 0 ? "bg-menta" : "bg-panel"}`}
            />
          ))}
        </div>

        <div
          data-gsap-reveal
          className="mb-7 inline-flex items-center gap-2 rounded-full bg-panel px-3 py-2 text-xs font-medium text-white/90"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4 text-menta">
            <path
              d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="12" cy="10" r="2" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          Saloneo ·{" "}
          {selectedCampus?.name ??
            (locationStatus === "not-found"
              ? "Sede no identificada"
              : "Sede por seleccionar")}
        </div>

        {(!selectedCampus || isEditingCampus) && (
          <div data-gsap-reveal className="mb-6">
            <label htmlFor="campus-selection" className="mb-2 block text-sm font-semibold">
              {locationStatus === "not-found"
                ? "No estás dentro del área de una sede"
                : "Selecciona tu sede"}
            </label>
            <select
              id="campus-selection"
              value={selectedCampus?.id ?? ""}
              onChange={(event) => handleCampusChange(event.target.value)}
              className="h-[52px] w-full rounded-2xl border border-white/35 bg-input px-4 text-base text-white focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/30"
            >
              <option value="">Elige una sede</option>
              {uniajcCampuses.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {selectedCampus && !isEditingCampus && (
          <button
            type="button"
            onClick={() => setIsEditingCampus(true)}
            className="mb-6 text-xs font-semibold text-menta underline decoration-menta/50 underline-offset-4 hover:decoration-menta"
          >
            Cambiar sede
          </button>
        )}

        <h1 data-gsap-reveal className="mb-7 text-[30px] font-bold leading-tight tracking-tight sm:text-[34px]">
          Registra tu atención
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset data-gsap-reveal>
            <legend className="mb-3 text-sm font-semibold">Soy</legend>
            <div className="grid grid-cols-2 gap-3">
              {roles.map((role) => {
                const isSelected = selectedRole === role.value;

                return (
                  <label
                    key={role.value}
                    className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-2xl border px-3 py-3 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-menta ${
                      isSelected
                        ? "border-menta bg-menta text-menta-ink"
                        : "border-white/10 bg-panel text-white hover:border-white/25"
                    }`}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={isSelected}
                      onChange={() => setSelectedRole(role.value)}
                    />
                    <RoleIcon type={role.icon} />
                    <span>{role.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div data-gsap-reveal>
            <label htmlFor="document-id" className="mb-2 block text-sm font-semibold">
              Número de documento
            </label>
            <input
              id="document-id"
              name="documentId"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6,10}"
              minLength={6}
              maxLength={10}
              title="Ingresa entre 6 y 10 dígitos, sin espacios ni guiones"
              placeholder="Ej. 1004506344"
              autoComplete="off"
              required
              className="h-[52px] w-full rounded-2xl border border-white/35 bg-input px-4 text-base text-white placeholder:text-texto focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/30"
            />
          </div>

          <div
            data-gsap-reveal
            className="flex items-start gap-3 text-sm leading-5 text-white/90"
          >
            <input
              id="privacy-acknowledged"
              name="privacyAcknowledged"
              type="checkbox"
              required
              className="mt-0.5 size-6 shrink-0 accent-menta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta"
            />
            <div className="flex flex-wrap gap-x-1">
              <label htmlFor="privacy-acknowledged" className="cursor-pointer">
                Leí el aviso de privacidad de esta demostración.
              </label>
              <Link
                href="/aviso-privacidad"
                className="text-menta underline decoration-menta/50 underline-offset-4 hover:decoration-menta"
              >
                Ver aviso
              </Link>
            </div>
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-red-300">
              {errorMessage}
            </p>
          )}

          <button
            data-gsap-reveal
            type="submit"
            disabled={isSubmitting}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-menta px-5 text-sm font-bold text-menta-ink transition-colors hover:bg-menta/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? "Abriendo tu espacio..." : "Continuar"}
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>

        <p data-gsap-reveal className="mt-5 text-center text-xs leading-5 text-texto">
          La sede se detecta por proximidad y se conserva durante esta sesión para el registro. Si la ubicación no está disponible, puedes seleccionarla manualmente.
        </p>
        <p data-gsap-reveal className="mt-2 text-center text-xs leading-5 text-texto">
          Modo demostración: no ingreses una cédula real. No se consulta SmartCampus ni se guarda el documento.
        </p>
      </section>
    </main>
  );
}
