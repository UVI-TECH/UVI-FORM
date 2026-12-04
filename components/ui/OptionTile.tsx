import Icon, { type IconName } from "./Icon";

type OptionTileProps = {
  label: string;
  icon?: IconName;
  selected?: boolean;
  /** large: fila de ancho completo; compact: ícono arriba y texto abajo (cabe 2 por fila en 320px). */
  size?: "large" | "compact";
  disabled?: boolean;
  onSelect: () => void;
  /** Enlace externo: se abre en otra pestaña y no genera registro. */
  href?: string;
};

const base =
  "group relative flex touch-manipulation items-center rounded-2xl border-[1.5px] transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-salida select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta active:scale-[0.98] disabled:cursor-default";

/** Opción grande tocable. En elección única, tocar = marcar y avanzar. */
export default function OptionTile({
  label,
  icon,
  selected = false,
  size = "large",
  disabled = false,
  onSelect,
  href,
}: OptionTileProps) {
  const large = size === "large";
  const layout = large
    ? "min-h-16 w-full gap-3.5 px-[18px] py-3 text-left text-[clamp(15px,4.4vw,17px)] leading-snug font-semibold"
    : "h-[84px] flex-col justify-center gap-1.5 px-1.5 text-center text-[13px] leading-tight font-semibold min-[360px]:text-[15px] lg:h-24 lg:text-base";
  const tone = selected
    ? "border-menta bg-menta text-menta-ink shadow-[0_8px_24px_-10px] shadow-menta/50"
    : "border-borde bg-panel/80 text-titulo hover:border-menta/50 hover:bg-panel";
  const iconTone = selected ? "text-menta-ink" : "text-menta";

  const content = (
    <>
      {icon && (
        <span className={`shrink-0 transition-colors ${iconTone}`}>
          <Icon name={icon} />
        </span>
      )}
      <span className={large ? "flex-1" : "w-full break-words"}>{label}</span>
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={`${base} ${layout} ${tone}`}>
        {content}
        <span className="text-texto transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <Icon name="externo" className="size-5" />
        </span>
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`${base} ${layout} ${tone}`}
    >
      {content}
      {large && (
        <span
          aria-hidden="true"
          className={`shrink-0 transition-[transform,color] duration-200 ${selected ? "text-menta-ink" : "text-texto/70 group-hover:translate-x-0.5"}`}
        >
          <Icon name={selected ? "si" : "siguiente"} className="size-5" />
        </span>
      )}
    </button>
  );
}
