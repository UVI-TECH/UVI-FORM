import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import Icon from "./Icon";

const control =
  "w-full rounded-xl border bg-input px-4 text-base text-titulo placeholder:text-texto/70 focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/30 aria-invalid:border-2 aria-invalid:border-error";

type FieldShellProps = { id: string; label: string; error?: string; children: ReactNode };

function FieldShell({ id, label, error, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-titulo">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string };

export function TextField({ id, label, error, className = "", ...props }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${control} h-12 border-texto ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; label: string; error?: string };

export function TextArea({ id, label, error, ...props }: TextAreaProps) {
  return (
    <FieldShell id={id} label={label} error={error}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${control} resize-none border-texto py-3`}
        {...props}
      />
    </FieldShell>
  );
}

type ConsentProps = { checked: boolean; error?: string; onChange: (checked: boolean) => void };

/** Autorización Ley 1581 en una línea; la política abre en otra pestaña para no perder el progreso. */
export function ConsentCheckbox({ checked, error, onChange }: ConsentProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3 py-2.5">
        <input
          id="consent"
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "consent-error" : undefined}
          className="mt-0.5 size-6 shrink-0 cursor-pointer accent-menta"
        />
        <label htmlFor="consent" className="cursor-pointer text-sm text-titulo">
          Acepto el tratamiento de mis datos.{" "}
          <a
            href="/aviso-privacidad"
            target="_blank"
            rel="noreferrer"
            className="text-menta underline underline-offset-2"
          >
            Ver política
          </a>
        </label>
      </div>
      {error && (
        <p id="consent-error" className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}

type PrimaryButtonProps = {
  children: ReactNode;
  pending?: boolean;
  pendingLabel?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  variant?: "primary" | "secondary";
  icon?: boolean;
};

export function PrimaryButton({
  children,
  pending = false,
  pendingLabel = "Enviando…",
  type = "submit",
  onClick,
  variant = "primary",
  icon = true,
}: PrimaryButtonProps) {
  const tone =
    variant === "primary"
      ? "bg-menta text-menta-ink disabled:bg-borde disabled:text-texto"
      : "border border-texto text-titulo";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
      className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta ${tone}`}
    >
      {pending ? pendingLabel : children}
      {!pending && icon && <Icon name="flecha" className="size-5" />}
    </button>
  );
}

type StepperProps = { id: string; label: string; value: number; max?: number; onChange: (value: number) => void };

export function Stepper({ id, label, value, max = 999, onChange }: StepperProps) {
  const set = (next: number) => onChange(Math.min(max, Math.max(0, next)));
  const button =
    "grid size-14 place-items-center rounded-xl border border-texto bg-panel text-titulo focus-visible:outline-2 focus-visible:outline-menta disabled:opacity-40";
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Restar uno a ${label}`} disabled={value <= 0} onClick={() => set(value - 1)} className={button}>
          <Icon name="menos" />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          value={value}
          onChange={(event) => set(Number(event.target.value) || 0)}
          className="h-14 w-full min-w-0 flex-1 rounded-xl bg-transparent text-center text-lg font-semibold text-titulo focus-visible:outline-2 focus-visible:outline-menta"
        />
        <button type="button" aria-label={`Sumar uno a ${label}`} disabled={value >= max} onClick={() => set(value + 1)} className={button}>
          <Icon name="mas" />
        </button>
      </div>
    </div>
  );
}

export function ContextChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-panel px-3 py-1.5 text-xs font-medium text-titulo">
      <span className="text-menta">
        <Icon name="ubicacion" className="size-4" />
      </span>
      {children}
    </span>
  );
}
