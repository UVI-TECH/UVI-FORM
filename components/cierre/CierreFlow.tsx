"use client";

import { useState, useTransition, type FormEvent } from "react";
import AppShell from "@/components/ui/AppShell";
import { ContextChip, PrimaryButton, Stepper, TextField, selectClass } from "@/components/ui/Fields";
import OptionTile from "@/components/ui/OptionTile";
import ResultIcon from "@/components/ui/ResultIcon";
import { shakeInvalid } from "@/lib/motion";
import StepView from "@/components/registro/StepView";
import { registrarCierre, verificarPin, type CierreInput } from "@/lib/registro/actions";
import { integrantes, modalidadesCierre, salas } from "@/lib/registro/catalog";

type Modalidad = CierreInput["modalidad"];
type Screen = "pin" | "form" | "listo";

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
      shakeInvalid();
      return;
    }
    startTransition(async () => {
      const result = await verificarPin(pin);
      if (result.status === "ok") {
        setErrors({});
        setScreen("form");
      } else {
        setErrors({ pin: "PIN incorrecto." });
        shakeInvalid();
      }
    });
  }

  function handleCierre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!integrante) nextErrors.integrante = "Elige tu nombre.";
    if (!sala) nextErrors.sala = "Elige la sala.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return shakeInvalid();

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
    <AppShell>
      {screen === "pin" && (
        <StepView
          key="pin"
          title="Cierre de turno"
          before={<ContextChip>Equipo UVI · {modalidadLabel}</ContextChip>}
          footer={
            <PrimaryButton form="pin-form" pending={pending} pendingLabel="Verificando…">
              Entrar
            </PrimaryButton>
          }
        >
          <form id="pin-form" noValidate onSubmit={handlePin} className="flex flex-col gap-6 pt-4">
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
          </form>
        </StepView>
      )}

      {screen === "form" && (
        <StepView
          key="form"
          title="Tu turno"
          before={<ContextChip>Hoy · {modalidadLabel} · franja {franjaActual()}</ContextChip>}
          footer={
            <div className="flex flex-col gap-2">
              <PrimaryButton form="cierre-form" pending={pending} pendingLabel="Cerrando…">
                Cerrar turno
              </PrimaryButton>
              {errors.form && (
                <p role="alert" className="text-center text-[13px] text-error">
                  {errors.form}
                </p>
              )}
            </div>
          }
        >
          <form id="cierre-form" noValidate onSubmit={handleCierre} className="flex flex-col gap-6">
            <div data-gsap-reveal className="flex flex-col gap-2">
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
              {errors.integrante && <p className="text-[13px] text-error">{errors.integrante}</p>}
            </div>
            <div data-gsap-reveal className="flex flex-col gap-2">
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
              {errors.sala && <p className="text-[13px] text-error">{errors.sala}</p>}
            </div>
            <div data-gsap-reveal>
              <Stepper id="salones" label="Salones visitados" value={salones} onChange={setSalones} />
            </div>
            <div data-gsap-reveal>
              <Stepper id="personas" label="Personas atendidas" value={personas} onChange={setPersonas} />
            </div>
          </form>
        </StepView>
      )}

      {screen === "listo" && (
        <StepView
          key="listo"
          title="Turno cerrado"
          center
          before={<ResultIcon tone="ok" />}
        >
          <p data-gsap-reveal className="text-texto">
            Gracias. Tu cierre quedó registrado.
          </p>
        </StepView>
      )}
    </AppShell>
  );
}
