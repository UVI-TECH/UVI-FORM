"use client";

import { pop } from "@/lib/motion";

const faces = [
  { value: 1, label: "Muy mal", mouth: "M8 17.5q4-4.5 8 0", tone: "bg-cara-1" },
  { value: 2, label: "Mal", mouth: "M8.5 17q3.5-2.5 7 0", tone: "bg-cara-2" },
  { value: 3, label: "Regular", mouth: "M8.5 16h7", tone: "bg-cara-3" },
  { value: 4, label: "Bien", mouth: "M8.5 15q3.5 2.5 7 0", tone: "bg-cara-4" },
  { value: 5, label: "Excelente", mouth: "M7.5 14.5q4.5 5 9 0", tone: "bg-cara-5" },
] as const;

type FacesProps = {
  labelledBy: string;
  value: number | null;
  disabled?: boolean;
  onSelect: (value: number) => void;
};

/** Satisfacción con caritas: tocar una envía el registro. Número accesible + texto, no solo color. */
export default function Faces({ labelledBy, value, disabled, onSelect }: FacesProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid grid-cols-5 gap-1">
      {faces.map((face) => {
        const checked = value === face.value;
        const dimmed = value !== null && !checked;
        return (
          <button
            key={face.value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={`${face.value} de 5, ${face.label}`}
            disabled={disabled}
            onClick={(event) => {
              pop(event.currentTarget.firstElementChild!);
              onSelect(face.value);
            }}
            className={`group flex touch-manipulation flex-col items-center gap-2 rounded-2xl py-2 transition-opacity duration-300 select-none focus-visible:outline-2 focus-visible:outline-menta disabled:cursor-wait ${dimmed ? "opacity-35" : ""}`}
          >
            <span
              className={`grid size-[clamp(2.875rem,14vw,3.75rem)] lg:size-[4.25rem] place-items-center rounded-full ${face.tone} transition-[box-shadow,transform] duration-200 ease-salida group-hover:-translate-y-0.5 group-active:scale-95 ${checked ? "ring-3 ring-titulo ring-offset-2 ring-offset-bg sm:ring-offset-card" : ""}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-[62%] text-bg">
                <circle cx="9" cy="10" r="1.3" fill="currentColor" />
                <circle cx="15" cy="10" r="1.3" fill="currentColor" />
                <path d={face.mouth} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span className={`text-[11px] leading-tight whitespace-nowrap sm:text-xs ${checked ? "font-semibold text-titulo" : "text-texto"}`}>
              {face.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
