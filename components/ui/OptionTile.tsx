import Icon, { type IconName } from "./Icon";

type OptionTileProps = {
  label: string;
  icon?: IconName;
  selected?: boolean;
  size?: "large" | "compact";
  onSelect: () => void;
  /** Enlace externo: se abre en otra pestaña y no genera registro. */
  href?: string;
};

const base =
  "flex items-center gap-3.5 rounded-2xl border-[1.5px] px-[18px] text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta";

/** Opción grande tocable (64px / 56px). En elección única, tocar = avanzar. */
export default function OptionTile({
  label,
  icon,
  selected = false,
  size = "large",
  onSelect,
  href,
}: OptionTileProps) {
  const sizeClass =
    size === "large" ? "h-16 w-full text-lg font-semibold" : "h-14 justify-center text-sm font-semibold";
  const tone = selected
    ? "border-menta bg-menta text-menta-ink"
    : "border-borde bg-panel text-titulo hover:border-menta/60";
  const iconTone = selected ? "text-menta-ink" : "text-menta";

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={`${base} ${sizeClass} ${tone}`}>
        {icon && <span className={iconTone}><Icon name={icon} /></span>}
        <span className="flex-1">{label}</span>
        <span className="text-texto"><Icon name="externo" className="size-5" /></span>
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`${base} ${sizeClass} ${tone}`}
    >
      {icon && <span className={iconTone}><Icon name={icon} /></span>}
      <span className={size === "large" ? "flex-1" : undefined}>{label}</span>
    </button>
  );
}
