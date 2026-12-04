"use client";

import { useEffect, useState } from "react";
import { ContextChip, selectClass } from "@/components/ui/Fields";
import { campusOptions, type CampusId } from "@/lib/registro/catalog";
import { findNearbyCampus } from "@/lib/uniajc-campuses";

type CampusPickerProps = {
  value: CampusId | null;
  error?: string;
  onChange: (campus: CampusId) => void;
};

type Status = "idle" | "locating" | "not-found" | "denied";

/**
 * Sede por geolocalización. La ubicación se usa solo en este navegador para elegir la sede:
 * no se envía ni se guarda. Si el permiso ya estaba concedido se detecta sola; si no,
 * se pide al tocar "Detectar mi sede" para no interrumpir la primera visita.
 */
export default function CampusPicker({ value, error, onChange }: CampusPickerProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [editing, setEditing] = useState(false);

  function detect() {
    if (!navigator.geolocation) {
      setStatus("denied");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const campus = findNearbyCampus(coords.latitude, coords.longitude);
        if (campus) {
          onChange(campus.id);
          setStatus("idle");
        } else {
          setStatus("not-found");
          setEditing(true);
        }
      },
      () => {
        setStatus("denied");
        setEditing(true);
      },
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 },
    );
  }

  useEffect(() => {
    if (value || !navigator.permissions) return;
    let active = true;
    navigator.permissions
      .query({ name: "geolocation" })
      .then((permission) => {
        if (active && permission.state === "granted") detect();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // Solo al montar: detectar sin preguntar si ya hay permiso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = campusOptions.find((campus) => campus.id === value);

  if (selected && !editing) {
    return (
      <div className="flex items-center gap-2">
        <ContextChip>{selected.name}</ContextChip>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="min-h-11 rounded-lg px-2 text-[13px] font-semibold text-menta underline decoration-menta/40 underline-offset-4 hover:decoration-menta focus-visible:outline-2 focus-visible:outline-menta"
        >
          Cambiar
        </button>
      </div>
    );
  }

  const hint =
    status === "not-found" ? "No estás cerca de una sede." : status === "denied" ? "No pudimos ubicarte." : null;

  return (
    <div className="flex flex-col gap-2">
      {!editing && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={detect}
            disabled={status === "locating"}
            className="inline-flex min-h-11 w-fit touch-manipulation items-center gap-2 rounded-full border border-menta/30 bg-menta/10 px-4 text-[13px] font-semibold text-menta transition-[background-color,transform] duration-200 hover:bg-menta/15 focus-visible:outline-2 focus-visible:outline-menta active:scale-[0.97] disabled:cursor-wait"
          >
            <span aria-hidden="true" className={status === "locating" ? "size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" : "size-2 rounded-full bg-menta shadow-[0_0_0_4px] shadow-menta/20"} />
            {status === "locating" ? "Buscando tu sede…" : "Detectar mi sede"}
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-11 rounded-lg px-2 text-[13px] font-semibold text-texto underline decoration-texto/40 underline-offset-4 hover:text-titulo focus-visible:outline-2 focus-visible:outline-menta"
          >
            Elegir sede
          </button>
        </div>
      )}
      {(editing || error || hint) && (
        <>
          <label htmlFor="sede" className="text-sm font-semibold">
            {hint ?? "Sede"}
          </label>
          <select
            id="sede"
            value={value ?? ""}
            onChange={(event) => {
              onChange(event.target.value as CampusId);
              setEditing(false);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "sede-error" : undefined}
            className={selectClass}
          >
            <option value="" disabled>
              Elige tu sede
            </option>
            {campusOptions.map((campus) => (
              <option key={campus.id} value={campus.id}>
                {campus.name}
              </option>
            ))}
          </select>
        </>
      )}
      {error && (
        <p id="sede-error" className="text-[13px] text-error">
          {error}
        </p>
      )}
    </div>
  );
}
