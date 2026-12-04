"use client";

import { useCallback, useEffect, useReducer, useRef, useState, useTransition, type FormEvent } from "react";
import AppShell from "@/components/ui/AppShell";
import Faces from "@/components/ui/Faces";
import { ConsentCheckbox, PrimaryButton, TextArea, TextField } from "@/components/ui/Fields";
import OptionTile from "@/components/ui/OptionTile";
import ResultIcon from "@/components/ui/ResultIcon";
import StepBar from "@/components/ui/StepBar";
import { registrar, validarDocumento } from "@/lib/registro/actions";
import {
  UVINAUTA_URL,
  formsFor,
  getForm,
  isDocument,
  isEmail,
  roles,
  type FlowQuestion,
} from "@/lib/registro/catalog";
import { motion, shakeInvalid } from "@/lib/motion";
import CampusPicker from "./CampusPicker";
import StepView from "./StepView";
import { initialState, reducer, type Step } from "./flow-state";

const HISTORY_KEY = "uviPaso";

export default function RegistrationFlow() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preselected, setPreselected] = useState<string | null>(null);
  /** Evita dobles toques mientras la opción elegida se muestra antes de avanzar. */
  const advancing = useRef(false);

  const step = state.history[state.history.length - 1];
  const form = state.formulario ? getForm(state.formulario) : null;
  const direction = state.direction;

  // ---------- Historial del navegador: el botón "atrás" del celular retrocede un paso ----------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // ?tipo=uvi-live preselecciona el formulario (enlaces compartidos).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- solo se puede leer la URL tras hidratar
    setPreselected(params.get("tipo"));
    params.delete("paso");
    const query = params.toString();
    window.history.replaceState({ [HISTORY_KEY]: 1 }, "", query ? `?${query}` : window.location.pathname);

    const onPop = (event: PopStateEvent) => {
      const length = Number(event.state?.[HISTORY_KEY]) || 1;
      advancing.current = false;
      dispatch({ type: "truncate", length });
      setErrors({});
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const go = useCallback(
    (next: Step) => {
      const length = state.history.length + 1;
      const params = new URLSearchParams(window.location.search);
      params.set("paso", String(length));
      window.history.pushState({ [HISTORY_KEY]: length }, "", `?${params.toString()}`);
      advancing.current = false;
      dispatch({ type: "push", step: next });
      setErrors({});
    },
    [state.history.length],
  );

  const back = () => window.history.back();

  /** Marca la opción, deja verla un instante y avanza. */
  function selectThen(select: () => void, advance: () => void) {
    if (advancing.current) return;
    advancing.current = true;
    select();
    window.setTimeout(advance, motion.selectDelayMs);
  }

  const clearError = (key: string) =>
    setErrors((current) => {
      if (!current[key] && !current.form) return current;
      const rest = { ...current };
      delete rest[key];
      delete rest.form;
      return rest;
    });

  function fail(nextErrors: Record<string, string>) {
    setErrors(nextErrors);
    shakeInvalid();
  }

  // ---------- Envío final ----------
  function submit(calificacion: number | null) {
    if (!form || !state.rol || !state.sede) return;
    dispatch({ type: "patch", patch: { calificacion } });
    startTransition(async () => {
      const result = await registrar({
        rol: state.rol!,
        documento: state.documento,
        consentimiento: state.consentimiento,
        sede: state.sede!,
        formulario: form.id,
        respuestas: state.respuestas,
        calificacion,
        datosBasicos: state.datosBasicos ?? undefined,
      });
      if (result.status === "ok") {
        window.history.replaceState({ [HISTORY_KEY]: 1 }, "", window.location.pathname);
        dispatch({ type: "finish", idRegistro: result.idRegistro });
      } else if (step !== "error") {
        go("error");
      }
    });
  }

  function nextAfterQuestion(index: number) {
    if (!form) return;
    if (index + 1 < form.questions.length) go(`q:${index + 1}`);
    else if (form.withRating) go("satisfaccion");
    else submit(null);
  }

  function startForm(id: string) {
    const chosen = getForm(id);
    if (!chosen) return;
    if (chosen.questions.length > 0) go("q:0");
    else if (chosen.withRating) go("satisfaccion");
  }

  function chooseForm(id: string) {
    dispatch({ type: "patch", patch: { formulario: id, respuestas: {}, calificacion: null } });
  }

  function afterIdentity() {
    const allowed = state.rol ? formsFor(state.rol) : [];
    if (preselected && allowed.some((option) => option.id === preselected)) {
      chooseForm(preselected);
      startForm(preselected);
    } else {
      go("tipo");
    }
  }

  // ---------- Paso 1: sede + rol + documento + autorización ----------
  function handleIdentify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!state.sede) nextErrors.sede = "Elige tu sede.";
    if (!state.rol) nextErrors.rol = "Elige tu rol.";
    if (!isDocument(state.documento)) nextErrors.documento = "Escribe de 6 a 10 números, sin puntos.";
    if (!state.consentimiento) nextErrors.consent = "Necesitamos tu autorización para continuar.";
    if (Object.keys(nextErrors).length > 0) return fail(nextErrors);
    setErrors({});

    startTransition(async () => {
      const result = await validarDocumento({
        rol: state.rol,
        documento: state.documento,
        consentimiento: state.consentimiento,
      });
      if (result.status !== "ok") {
        setErrors({ form: "No pudimos validar tu documento. Intenta de nuevo." });
        return;
      }
      dispatch({ type: "patch", patch: { datosBasicos: null } });
      if (result.encontrado) afterIdentity();
      else go("datos");
    });
  }

  function handleBasicData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nombre = String(data.get("nombre") ?? "").trim();
    const correo = String(data.get("correo") ?? "").trim();
    const nextErrors: Record<string, string> = {};
    if (nombre.length < 3) nextErrors.nombre = "Escribe tu nombre completo.";
    if (!isEmail(correo)) nextErrors.correo = "Revisa tu correo.";
    if (Object.keys(nextErrors).length > 0) return fail(nextErrors);
    dispatch({ type: "patch", patch: { datosBasicos: { nombre, correo } } });
    afterIdentity();
  }

  // ---------- Render ----------
  const questionIndex = step.startsWith("q:") ? Number(step.slice(2)) : -1;
  const total = 2 + (form ? form.questions.length + (form.withRating ? 1 : 0) : 2);
  const position =
    step === "identificacion" || step === "datos"
      ? 1
      : step === "tipo"
        ? 2
        : questionIndex >= 0
          ? 3 + questionIndex
          : total;
  const showBar = !["listo", "error"].includes(step);

  return (
    <AppShell
      header={showBar ? <StepBar step={position} total={total} onBack={state.history.length > 1 ? back : undefined} /> : undefined}
    >
      {step === "identificacion" && (
        <StepView
          key={step}
          direction={direction}
          title="Registra tu atención"
          before={
            <CampusPicker
              value={state.sede}
              error={errors.sede}
              onChange={(sede) => {
                clearError("sede");
                dispatch({ type: "patch", patch: { sede } });
              }}
            />
          }
          footer={
            <div className="flex flex-col gap-2">
              <PrimaryButton form="identificacion" pending={pending} pendingLabel="Validando…">
                Continuar
              </PrimaryButton>
              {errors.form && (
                <p role="alert" className="text-center text-[13px] text-error">
                  {errors.form}
                </p>
              )}
            </div>
          }
        >
          <form id="identificacion" noValidate onSubmit={handleIdentify} className="flex flex-col gap-6">
            <fieldset data-gsap-reveal className="flex flex-col gap-2.5">
              <legend className="mb-2.5 text-sm font-semibold">Soy</legend>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((role) => (
                  <OptionTile
                    key={role.value}
                    size="compact"
                    label={role.label}
                    icon={role.icon}
                    selected={state.rol === role.value}
                    onSelect={() => {
                      clearError("rol");
                      dispatch({ type: "patch", patch: { rol: role.value } });
                    }}
                  />
                ))}
              </div>
              {errors.rol && <p className="text-[13px] text-error">{errors.rol}</p>}
            </fieldset>
            <div data-gsap-reveal>
              <TextField
                id="documento"
                label="Número de documento"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="go"
                maxLength={10}
                placeholder="Ej. 1004506344"
                value={state.documento}
                error={errors.documento}
                onChange={(event) => {
                  clearError("documento");
                  dispatch({ type: "patch", patch: { documento: event.target.value.replace(/\D/g, "") } });
                }}
              />
            </div>
            <div data-gsap-reveal>
              <ConsentCheckbox
                checked={state.consentimiento}
                error={errors.consent}
                onChange={(consentimiento) => {
                  clearError("consent");
                  dispatch({ type: "patch", patch: { consentimiento } });
                }}
              />
            </div>
          </form>
        </StepView>
      )}

      {step === "datos" && (
        <StepView
          key={step}
          direction={direction}
          title="Completa tus datos"
          footer={<PrimaryButton form="datos">Continuar</PrimaryButton>}
        >
          <form id="datos" noValidate onSubmit={handleBasicData} className="flex flex-col gap-6">
            <div data-gsap-reveal>
              <TextField id="nombre" name="nombre" label="Nombre completo" autoComplete="name" error={errors.nombre} defaultValue={state.datosBasicos?.nombre} />
            </div>
            <div data-gsap-reveal>
              <TextField id="correo" name="correo" type="email" label="Correo" autoComplete="email" inputMode="email" placeholder="nombre@correo.com" error={errors.correo} defaultValue={state.datosBasicos?.correo} />
            </div>
          </form>
        </StepView>
      )}

      {step === "tipo" && state.rol && (
        <StepView key={step} direction={direction} title="¿Qué vienes a registrar?">
          <div role="group" aria-labelledby="step-title" className="flex flex-col gap-3">
            {formsFor(state.rol).map((option) => (
              <div key={option.id} data-gsap-reveal>
                <OptionTile
                  label={option.title}
                  icon={option.icon}
                  selected={state.formulario === option.id}
                  onSelect={() => selectThen(() => chooseForm(option.id), () => startForm(option.id))}
                />
              </div>
            ))}
            {(state.rol === "estudiante" || state.rol === "egresado") && (
              <div data-gsap-reveal className="mt-3 flex flex-col gap-3">
                <p className="text-xs font-semibold tracking-[0.08em] text-texto uppercase">¿Solo tienes una duda?</p>
                <OptionTile label="Pregúntale a Uvinauta" icon="robot" href={UVINAUTA_URL} onSelect={() => {}} />
              </div>
            )}
          </div>
        </StepView>
      )}

      {form && questionIndex >= 0 && form.questions[questionIndex] && (
        <QuestionStep
          key={step}
          direction={direction}
          question={form.questions[questionIndex]}
          value={state.respuestas[form.questions[questionIndex].id] ?? ""}
          isLast={questionIndex === form.questions.length - 1 && !form.withRating}
          pending={pending}
          onAnswer={(value) => dispatch({ type: "answer", id: form.questions[questionIndex].id, value })}
          onChoose={(value) =>
            selectThen(
              () => dispatch({ type: "answer", id: form.questions[questionIndex].id, value }),
              () => nextAfterQuestion(questionIndex),
            )
          }
          onNext={() => nextAfterQuestion(questionIndex)}
        />
      )}

      {step === "satisfaccion" && (
        <StepView key={step} direction={direction} title="¿Cómo te atendimos?">
          <div data-gsap-reveal className="pt-2">
            <Faces labelledBy="step-title" value={state.calificacion} disabled={pending} onSelect={submit} />
          </div>
          <p role="status" className={`text-center text-sm text-texto transition-opacity duration-300 ${pending ? "opacity-100" : "opacity-0"}`}>
            Enviando…
          </p>
        </StepView>
      )}

      {step === "listo" && (
        <StepView
          key={step}
          title="¡Listo, gracias!"
          center
          before={<ResultIcon tone="ok" />}
          footer={
            <PrimaryButton type="button" variant="secondary" icon={false} onClick={() => dispatch({ type: "reset" })}>
              Hacer otro registro
            </PrimaryButton>
          }
        >
          <p data-gsap-reveal className="text-texto">
            Tu atención quedó registrada.
          </p>
          {state.idRegistro && (
            <p data-gsap-reveal className="rounded-full border border-white/[0.06] bg-panel/60 px-3 py-1 font-mono text-xs text-texto">
              {state.idRegistro}
            </p>
          )}
        </StepView>
      )}

      {step === "error" && (
        <StepView
          key={step}
          title="No se pudo enviar"
          center
          before={<ResultIcon tone="error" />}
          footer={
            <div className="flex flex-col gap-3">
              <PrimaryButton type="button" icon={false} pending={pending} onClick={() => submit(state.calificacion)}>
                Reintentar
              </PrimaryButton>
              <PrimaryButton type="button" variant="secondary" icon={false} onClick={back}>
                Revisar respuestas
              </PrimaryButton>
            </div>
          }
        >
          <p data-gsap-reveal className="text-texto">
            Tus respuestas siguen aquí.
          </p>
        </StepView>
      )}
    </AppShell>
  );
}

type QuestionStepProps = {
  question: FlowQuestion;
  value: string;
  isLast: boolean;
  pending: boolean;
  direction: 1 | -1;
  onAnswer: (value: string) => void;
  onChoose: (value: string) => void;
  onNext: () => void;
};

/** Una pregunta por pantalla: opciones = tocar y avanzar; texto = escribir y continuar. */
function QuestionStep({ question, value, isLast, pending, direction, onAnswer, onChoose, onNext }: QuestionStepProps) {
  const [error, setError] = useState("");

  if (question.options) {
    return (
      <StepView title={question.label} direction={direction}>
        <div role="group" aria-labelledby="step-title" className="flex flex-col gap-3">
          {question.options.map((option) => (
            <div key={option.value} data-gsap-reveal>
              <OptionTile
                label={option.label}
                icon={option.value === "si" ? "si" : option.value === "no" ? "no" : undefined}
                selected={value === option.value}
                onSelect={() => onChoose(option.value)}
              />
            </div>
          ))}
        </div>
      </StepView>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.required && !value.trim()) {
      setError("Este dato es necesario.");
      shakeInvalid();
      return;
    }
    onNext();
  }

  const label = isLast ? "Enviar" : !question.required && !value.trim() ? "Omitir" : "Continuar";
  const formId = `pregunta-${question.id}`;

  return (
    <StepView
      title={question.label}
      direction={direction}
      footer={
        <PrimaryButton form={formId} pending={pending}>
          {label}
        </PrimaryButton>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div data-gsap-reveal>
          {question.type === "textarea" ? (
            <TextArea
              id={question.id}
              label={question.label}
              hideLabel
              placeholder={question.required ? question.placeholder : `${question.placeholder ?? "Escribe aquí"} (opcional)`}
              maxLength={1000}
              value={value}
              error={error}
              onChange={(event) => {
                setError("");
                onAnswer(event.target.value);
              }}
            />
          ) : (
            <TextField
              id={question.id}
              type={question.type === "date" ? "date" : "text"}
              label={question.label}
              hideLabel
              placeholder={question.required ? question.placeholder : `${question.placeholder ?? "Escribe aquí"} (opcional)`}
              maxLength={200}
              enterKeyHint={isLast ? "send" : "next"}
              value={value}
              error={error}
              onChange={(event) => {
                setError("");
                onAnswer(event.target.value);
              }}
            />
          )}
        </div>
      </form>
    </StepView>
  );
}
