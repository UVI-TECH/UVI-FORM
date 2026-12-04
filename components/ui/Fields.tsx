import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import Icon from "./Icon";

const control =
  "w-full rounded-2xl border-[1.5px] border-borde bg-input px-4 text-base text-titulo transition-[border-color,box-shadow] duration-200 placeholder:text-texto/60 hover:border-texto/60 focus-visible:border-menta focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-menta/15 aria-invalid:border-error aria-invalid:ring-4 aria-invalid:ring-error/10";

type FieldShellProps = { id: string; label: string; error?: string; hideLabel?: boolean; children: ReactNode };

function FieldShell({ id, label, error, hideLabel = false, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-semibold text-titulo"}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-[13px] text-error">
          <Icon name="no" className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hideLabel?: boolean };

export function TextField({ id, label, error, hideLabel, className = "", ...props }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} error={error} hideLabel={hideLabel}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${control} h-14 ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; label: string; error?: string; hideLabel?: boolean };

export function TextArea({ id, label, error, hideLabel, ...props }: TextAreaProps) {
  return (
    <FieldShell id={id} label={label} error={error} hideLabel={hideLabel}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${control} min-h-32 resize-none py-3.5 leading-relaxed`}
        {...props}
      />
    </FieldShell>
  );
}

export const selectClass = `${control} h-14 cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")] bg-[length:20px] bg-[right_1rem_center] bg-no-repeat pr-12`;

type ConsentProps = { checked: boolean; error?: string; onChange: (checked: boolean) => void };

/** Autorización Ley 1581 en una línea; la política abre en otra pestaña para no perder el progreso. */
export function ConsentCheckbox({ checked, error, onChange }: ConsentProps) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="consent"
        className="group flex cursor-pointer items-start gap-3 rounded-2xl py-1 text-sm leading-6 text-titulo select-none"
      >
        <span className="relative grid size-6 shrink-0 place-items-center">
          <input
            id="consent"
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "consent-error" : undefined}
            className="peer size-6 cursor-pointer appearance-none rounded-lg border-[1.5px] border-texto/70 bg-input transition-[background-color,border-color,box-shadow] duration-200 group-hover:border-menta/70 checked:border-menta checked:bg-menta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta aria-invalid:border-error"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute size-4 scale-50 text-menta-ink opacity-0 transition-[transform,opacity] duration-200 ease-salida peer-checked:scale-100 peer-checked:opacity-100"
          >
            <path d="m5 12 5 5 9-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span>
          Acepto el tratamiento de mis datos.{" "}
          <a
            href="/aviso-privacidad"
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="font-medium whitespace-nowrap text-menta underline decoration-menta/40 underline-offset-4 hover:decoration-menta"
          >
            Ver política
          </a>
        </span>
      </label>
      {error && (
        <p id="consent-error" className="flex items-center gap-1.5 text-[13px] text-error">
          <Icon name="no" className="size-3.5 shrink-0" />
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
  /** id del <form> al que pertenece cuando el botón vive en el pie fijo, fuera del form. */
  form?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  icon?: boolean;
};

export function PrimaryButton({
  children,
  pending = false,
  pendingLabel = "Enviando…",
  type = "submit",
  form,
  onClick,
  variant = "primary",
  icon = true,
}: PrimaryButtonProps) {
  const tone =
    variant === "primary"
      ? "bg-menta text-menta-ink shadow-[0_10px_30px_-12px] shadow-menta/60 hover:brightness-105 disabled:shadow-none"
      : "border-[1.5px] border-borde text-titulo hover:border-texto/60 hover:bg-white/[0.03]";
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={pending}
      aria-busy={pending}
      className={`group flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition-[transform,filter,background-color,border-color,box-shadow] duration-200 ease-salida select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${tone}`}
    >
      {pending ? (
        <>
          <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
          {pendingLabel}
        </>
      ) : (
        <>
          {children}
          {icon && (
            <span className="transition-transform duration-200 ease-salida group-hover:translate-x-0.5">
              <Icon name="flecha" className="size-5" />
            </span>
          )}
        </>
      )}
    </button>
  );
}

type StepperProps = { id: string; label: string; value: number; max?: number; onChange: (value: number) => void };

export function Stepper({ id, label, value, max = 999, onChange }: StepperProps) {
  const set = (next: number) => onChange(Math.min(max, Math.max(0, next)));
  const button =
    "grid size-14 shrink-0 touch-manipulation place-items-center rounded-2xl border-[1.5px] border-borde bg-panel/80 text-titulo transition-[transform,border-color] duration-150 hover:border-menta/50 focus-visible:outline-2 focus-visible:outline-menta active:scale-95 disabled:opacity-35";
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
          className="h-14 w-full min-w-0 flex-1 rounded-2xl bg-transparent text-center text-2xl font-bold tabular-nums text-titulo focus-visible:outline-2 focus-visible:outline-menta"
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
    <span className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full border border-white/[0.06] bg-panel/80 px-3 text-[13px] font-medium text-titulo">
      <span className="text-menta">
        <Icon name="ubicacion" className="size-4" />
      </span>
      {children}
    </span>
  );
}
