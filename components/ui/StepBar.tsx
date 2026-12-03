import Icon from "./Icon";

type StepBarProps = {
  step: number;
  total: number;
  onBack?: () => void;
};

/** Progreso mínimo del v4: botón Volver solo ícono + barra segmentada. */
export default function StepBar({ step, total, onBack }: StepBarProps) {
  return (
    <div className="flex h-15 items-center gap-3 pr-6 pl-3">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver"
          className="grid size-11 shrink-0 place-items-center rounded-xl text-titulo hover:bg-panel focus-visible:outline-2 focus-visible:outline-menta"
        >
          <Icon name="atras" />
        </button>
      ) : (
        <span aria-hidden="true" className="size-11 shrink-0" />
      )}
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
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors ${index < step ? "bg-menta" : "bg-borde"}`}
          />
        ))}
      </div>
    </div>
  );
}
