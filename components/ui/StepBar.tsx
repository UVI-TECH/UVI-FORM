import Icon from "./Icon";

type StepBarProps = {
  step: number;
  total: number;
  onBack?: () => void;
};

/** Progreso mínimo del v4: botón Volver solo ícono + barra segmentada que se llena con animación. */
export default function StepBar({ step, total, onBack }: StepBarProps) {
  return (
    <div className="flex h-15 items-center gap-3 pr-6 pl-3 sm:pr-8 sm:pl-5 lg:h-17 lg:pr-10 lg:pl-7">
      <button
        type="button"
        onClick={onBack}
        aria-label="Volver"
        disabled={!onBack}
        className="grid size-11 shrink-0 place-items-center rounded-xl text-titulo transition-[opacity,background-color] duration-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-menta active:scale-95 disabled:pointer-events-none disabled:opacity-0"
      >
        <Icon name="atras" />
      </button>
      <div
        role="progressbar"
        aria-label="Progreso del registro"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`Paso ${step} de ${total}`}
        className="flex flex-1 gap-1.5"
      >
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-borde">
            <span
              className={`block h-full origin-left rounded-full bg-menta transition-transform duration-500 ease-salida ${index < step ? "scale-x-100" : "scale-x-0"}`}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
