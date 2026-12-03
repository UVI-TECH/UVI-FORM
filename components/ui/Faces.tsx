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

/** Satisfacción con caritas: tocar una envía el registro. Número + texto, no solo color. */
export default function Faces({ labelledBy, value, disabled, onSelect }: FacesProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex justify-between">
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
            onClick={() => onSelect(face.value)}
            className={`flex flex-col items-center gap-2 rounded-2xl p-1 transition-opacity focus-visible:outline-2 focus-visible:outline-menta disabled:cursor-wait ${dimmed ? "opacity-40" : ""}`}
          >
            <span
              className={`grid size-15 place-items-center rounded-full ${face.tone} ${checked ? "ring-3 ring-titulo" : ""}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-9 text-bg">
                <circle cx="9" cy="10" r="1.3" fill="currentColor" />
                <circle cx="15" cy="10" r="1.3" fill="currentColor" />
                <path d={face.mouth} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span className={`text-xs ${checked ? "text-titulo" : "text-texto"}`}>{face.label}</span>
          </button>
        );
      })}
    </div>
  );
}
