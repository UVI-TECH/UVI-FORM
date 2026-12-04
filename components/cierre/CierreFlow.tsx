"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ContextChip, PrimaryButton, Stepper, TextField } from "@/components/ui/Fields";
import Icon from "@/components/ui/Icon";
import OptionTile from "@/components/ui/OptionTile";
import StepView from "@/components/registro/StepView";
import { registrarCierre, verificarPin, type CierreInput } from "@/lib/registro/actions";
import { integrantes, modalidadesCierre, salas } from "@/lib/registro/catalog";

type Modalidad = CierreInput["modalidad"];
type Screen = "pin" | "form" | "listo";

const selectClass =
  "h-12 w-full rounded-xl border border-texto bg-input px-4 text-base text-titulo focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/30 aria-invalid:border-2 aria-invalid:border-error";

function franjaActual() {
  const hour = new Date().getHours();
  return hour < 12 ? "mañana" : hour < 18 ? "tarde" : "noche";
}

/**
 * Cierre de turno del equipo UVI. El PIN se guarda solo en memoria y se vuelve a
 * validar en el servidor al enviar: no hay sesión. Fecha y franja son automáticas.
 */
export default function CierreFlow() {
  const [screen, setScreen] = useState<Screen>("pin");
  const [pending, startTransition] = useTransition();
  const [modalidad, setModalidad] = useState<Modalidad>("presencial");
  const [pin, setPin] = useState("");
  const [integrante, setIntegrante] = useState("");
  const [sala, setSala] = useState("");
  const [salones, setSalones] = useState(0);
  const [personas, setPersonas] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const modalidadLabel = modalidadesCierre.find((option) => option.value === modalidad)?.label;

  function handlePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(pin)) {
      setErrors({ pin: "Escribe el PIN del equipo." });
      return;
    }
    startTransition(async () => {
      const result = await verificarPin(pin);
      if (result.status === "ok") {
        setErrors({});
        setScreen("form");
      } else {
        setErrors({ pin: "PIN incorrecto." });
      }
    });
  }

  function handleCierre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!integrante) nextErrors.integrante = "Elige tu nombre.";
    if (!sala) nextErrors.sala = "Elige la sala.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    startTransition(async () => {
      const result = await registrarCierre({
        pin,
        modalidad,
        integrante,
        sala,
        salonesVisitados: salones,
        personasAtendidas: personas,
      });
      if (result.status === "ok") {
        setPin("");
        setScreen("listo");
      } else if (result.status === "denied") {
        setPin("");
        setErrors({ pin: "El PIN cambió o expiró. Ingrésalo de nuevo." });
        setScreen("pin");
      } else {
        setErrors({ form: "No se pudo cerrar el turno. Intenta de nuevo." });
      }
    });
  }

  return (
    <main className="mx-auto min-h-svh w-full max-w-md bg-bg pt-10">
      {screen === "pin" && (
        <StepView key="pin" title="Cierre de turno" before={<ContextChip>Equipo UVI · {modalidadLabel}</ContextChip>}>
          <form noValidate onSubmit={handlePin} className="flex flex-col gap-6">
            <fieldset data-gsap-reveal>
              <legend className="mb-2.5 text-sm font-semibold">Turno</legend>
              <div className="grid grid-cols-2 gap-3">
                {modalidadesCierre.map((option) => (
                  <OptionTile
                    key={option.value}
                    size="compact"
                    label={option.label}
                    icon={option.icon}
                    selected={modalidad === option.value}
                    onSelect={() => setModalidad(option.value)}
                  />
                ))}
              </div>
            </fieldset>
            <div data-gsap-reveal>
              <TextField
                id="pin"
                label="PIN"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                placeholder="6 dígitos"
                value={pin}
                error={errors.pin}
                onChange={(event) => {
                  setPin(event.target.value.replace(/\D/g, ""));
                  setErrors({});
                }}
              />
            </div>
            <div data-gsap-reveal>
              <PrimaryButton pending={pending} pendingLabel="Verificando…">
                Entrar
              </PrimaryButton>
            </div>
          </form>
        </StepView>
      )}

      {screen === "form" && (
        <StepView key="form" title="Tu turno" before={<ContextChip>Hoy · {modalidadLabel} · franja {franjaActual()}</ContextChip>}>
          <form noValidate onSubmit={handleCierre} className="flex flex-col gap-6">
            <div data-gsap-reveal className="flex flex-col gap-1.5">
              <label htmlFor="integrante" className="text-sm font-semibold">
                Integrante
              </label>
              <select
                id="integrante"
                value={integrante}
                onChange={(event) => setIntegrante(event.target.value)}
                aria-invalid={errors.integrante ? true : undefined}
                className={selectClass}
              >
                <option value="" disabled>
                  Selecciona tu nombre
                </option>
                {integrantes.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              {errors.integrante && <p className="text-xs text-error">{errors.integrante}</p>}
            </div>
            <div data-gsap-reveal className="flex flex-col gap-1.5">
              <label htmlFor="sala" className="text-sm font-semibold">
                Sala
              </label>
              <select
                id="sala"
                value={sala}
                onChange={(event) => setSala(event.target.value)}
                aria-invalid={errors.sala ? true : undefined}
                className={selectClass}
              >
                <option value="" disabled>
                  Selecciona la sala
                </option>
                {salas.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              {errors.sala && <p className="text-xs text-error">{errors.sala}</p>}
            </div>
            <div data-gsap-reveal>
              <Stepper id="salones" label="Salones visitados" value={salones} onChange={setSalones} />
            </div>
            <div data-gsap-reveal>
              <Stepper id="personas" label="Personas atendidas" value={personas} onChange={setPersonas} />
            </div>
            <div data-gsap-reveal className="flex flex-col gap-2">
              <PrimaryButton pending={pending} pendingLabel="Cerrando…">
                Cerrar turno
              </PrimaryButton>
              {errors.form && (
                <p role="alert" className="text-center text-xs text-error">
                  {errors.form}
                </p>
              )}
            </div>
          </form>
        </StepView>
      )}

      {screen === "listo" && (
        <StepView
          key="listo"
          title="Turno cerrado"
          center
          before={
            <span className="mx-auto grid size-22 place-items-center rounded-full border-4 border-menta text-menta">
              <Icon name="si" className="size-11" />
            </span>
          }
        >
          <p data-gsap-reveal className="text-texto">
            Gracias. Tu cierre quedó registrado.
          </p>
        </StepView>
      )}
    </main>
  );
}
