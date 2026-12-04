"use client";

import { useCallback, useEffect, useReducer, useState, useTransition, type FormEvent } from "react";
import Faces from "@/components/ui/Faces";
import { ConsentCheckbox, PrimaryButton, TextArea, TextField } from "@/components/ui/Fields";
import Icon from "@/components/ui/Icon";
import OptionTile from "@/components/ui/OptionTile";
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
import CampusPicker from "./CampusPicker";
import StepView from "./StepView";
import { initialState, reducer, type Step } from "./flow-state";

const HISTORY_KEY = "uviPaso";

export default function RegistrationFlow() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preselected, setPreselected] = useState<string | null>(null);

  const step = state.history[state.history.length - 1];
  const form = state.formulario ? getForm(state.formulario) : null;

  // ---------- Historial del navegador: el botón "atrás" del celular retrocede un paso ----------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // ?tipo=uvi-live preselecciona el formulario (enlaces compartidos, sin QR).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- solo se puede leer la URL tras hidratar
    setPreselected(params.get("tipo"));
    params.delete("paso");
    const query = params.toString();
    window.history.replaceState({ [HISTORY_KEY]: 1 }, "", query ? `?${query}` : window.location.pathname);

    const onPop = (event: PopStateEvent) => {
      const length = Number(event.state?.[HISTORY_KEY]) || 1;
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
      dispatch({ type: "push", step: next });
      setErrors({});
    },
    [state.history.length],
  );

  const back = () => window.history.back();
  const clearError = (key: string) =>
    setErrors((current) => {
      if (!current[key] && !current.form) return current;
      const rest = { ...current };
      delete rest[key];
      delete rest.form;
      return rest;
    });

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

  function chooseForm(id: string) {
    const chosen = getForm(id);
    if (!chosen) return;
    dispatch({ type: "patch", patch: { formulario: id, respuestas: {}, calificacion: null } });
    if (chosen.questions.length > 0) go("q:0");
    else if (chosen.withRating) go("satisfaccion");
  }

  function afterIdentity() {
    const allowed = state.rol ? formsFor(state.rol) : [];
    if (preselected && allowed.some((option) => option.id === preselected)) chooseForm(preselected);
    else go("tipo");
  }

  // ---------- Paso 1: sede + rol + documento + autorización ----------
  function handleIdentify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!state.sede) nextErrors.sede = "Elige tu sede.";
    if (!state.rol) nextErrors.rol = "Elige tu rol.";
    if (!isDocument(state.documento)) nextErrors.documento = "Escribe de 6 a 10 números, sin puntos.";
    if (!state.consentimiento) nextErrors.consent = "Necesitamos tu autorización para continuar.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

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
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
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
    <main className="mx-auto min-h-svh w-full max-w-md bg-bg">
      {showBar && (
        <StepBar step={position} total={total} onBack={state.history.length > 1 ? back : undefined} />
      )}

      {step === "identificacion" && (
        <StepView
          key={step}
          title="Registra tu atención"
          before={<CampusPicker value={state.sede} error={errors.sede} onChange={(sede) => {
                clearError("sede");
                dispatch({ type: "patch", patch: { sede } });
              }} />}
        >
          <form noValidate onSubmit={handleIdentify} className="flex flex-col gap-6">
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
              {errors.rol && <p className="text-xs text-error">{errors.rol}</p>}
            </fieldset>
            <div data-gsap-reveal>
              <TextField
                id="documento"
                label="Número de documento"
                inputMode="numeric"
                autoComplete="off"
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
            <div data-gsap-reveal className="flex flex-col gap-2">
              <PrimaryButton pending={pending} pendingLabel="Validando…">
                Continuar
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

      {step === "datos" && (
        <StepView key={step} title="Completa tus datos">
          <form noValidate onSubmit={handleBasicData} className="flex flex-col gap-6">
            <div data-gsap-reveal>
              <TextField id="nombre" name="nombre" label="Nombre completo" autoComplete="name" error={errors.nombre} defaultValue={state.datosBasicos?.nombre} />
            </div>
            <div data-gsap-reveal>
              <TextField id="correo" name="correo" type="email" label="Correo" autoComplete="email" placeholder="nombre@correo.com" error={errors.correo} defaultValue={state.datosBasicos?.correo} />
            </div>
            <div data-gsap-reveal>
              <PrimaryButton>Continuar</PrimaryButton>
            </div>
          </form>
        </StepView>
      )}

      {step === "tipo" && state.rol && (
        <StepView key={step} title="¿Qué vienes a registrar?">
          <div role="group" aria-labelledby="step-title" className="flex flex-col gap-3">
            {formsFor(state.rol).map((option) => (
              <div key={option.id} data-gsap-reveal>
                <OptionTile label={option.title} icon={option.icon} onSelect={() => chooseForm(option.id)} />
              </div>
            ))}
            {(state.rol === "estudiante" || state.rol === "egresado") && (
              <div data-gsap-reveal>
                <OptionTile label="Uvinauta" icon="robot" href={UVINAUTA_URL} onSelect={() => {}} />
              </div>
            )}
          </div>
        </StepView>
      )}

      {form && questionIndex >= 0 && form.questions[questionIndex] && (
        <QuestionStep
          key={step}
          question={form.questions[questionIndex]}
          value={state.respuestas[form.questions[questionIndex].id] ?? ""}
          isLast={questionIndex === form.questions.length - 1 && !form.withRating}
          pending={pending}
          onAnswer={(value) => dispatch({ type: "answer", id: form.questions[questionIndex].id, value })}
          onNext={() => nextAfterQuestion(questionIndex)}
        />
      )}

      {step === "satisfaccion" && (
        <StepView key={step} title="¿Cómo te atendimos?">
          <div data-gsap-reveal>
            <Faces labelledBy="step-title" value={state.calificacion} disabled={pending} onSelect={submit} />
          </div>
          {pending && (
            <p role="status" className="text-center text-sm text-texto">
              Enviando…
            </p>
          )}
        </StepView>
      )}

      {step === "listo" && (
        <StepView key={step} title="¡Listo, gracias!" center before={<ResultIcon tone="ok" />}>
          <p data-gsap-reveal className="text-texto">
            Tu atención quedó registrada.
          </p>
          {state.idRegistro && (
            <p data-gsap-reveal className="text-xs text-texto">
              Código {state.idRegistro}
            </p>
          )}
          <div data-gsap-reveal className="mt-8 w-full">
            <PrimaryButton type="button" variant="secondary" icon={false} onClick={() => dispatch({ type: "reset" })}>
              Hacer otro registro
            </PrimaryButton>
          </div>
        </StepView>
      )}

      {step === "error" && (
        <StepView key={step} title="No se pudo enviar" center before={<ResultIcon tone="error" />}>
          <p data-gsap-reveal className="text-texto">
            Tus respuestas siguen aquí.
          </p>
          <div data-gsap-reveal className="mt-8 flex w-full flex-col gap-3">
            <PrimaryButton type="button" icon={false} pending={pending} onClick={() => submit(state.calificacion)}>
              Reintentar
            </PrimaryButton>
            <PrimaryButton type="button" variant="secondary" icon={false} onClick={back}>
              Revisar respuestas
            </PrimaryButton>
          </div>
        </StepView>
      )}
    </main>
  );
}

function ResultIcon({ tone }: { tone: "ok" | "error" }) {
  const ok = tone === "ok";
  return (
    <span
      className={`mx-auto grid size-22 place-items-center rounded-full border-4 ${ok ? "border-menta text-menta" : "border-error text-error"}`}
    >
      <Icon name={ok ? "si" : "no"} className="size-11" />
    </span>
  );
}

type QuestionStepProps = {
  question: FlowQuestion;
  value: string;
  isLast: boolean;
  pending: boolean;
  onAnswer: (value: string) => void;
  onNext: () => void;
};

/** Una pregunta por pantalla: opciones = tocar y avanzar; texto = escribir y continuar. */
function QuestionStep({ question, value, isLast, pending, onAnswer, onNext }: QuestionStepProps) {
  const [error, setError] = useState("");

  if (question.options) {
    return (
      <StepView title={question.label}>
        <div role="group" aria-labelledby="step-title" className="flex flex-col gap-3">
          {question.options.map((option) => (
            <div key={option.value} data-gsap-reveal>
              <OptionTile
                label={option.label}
                icon={option.value === "si" ? "si" : option.value === "no" ? "no" : undefined}
                selected={value === option.value}
                onSelect={() => {
                  onAnswer(option.value);
                  onNext();
                }}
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
      return;
    }
    onNext();
  }

  const label = isLast ? "Enviar" : !question.required && !value.trim() ? "Omitir" : "Continuar";

  return (
    <StepView title={question.label}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div data-gsap-reveal>
          {question.type === "textarea" ? (
            <TextArea
              id={question.id}
              label={question.required ? "Tu respuesta" : "Tu respuesta (opcional)"}
              placeholder={question.placeholder}
              maxLength={1000}
              value={value}
              error={error}
              onChange={(event) => onAnswer(event.target.value)}
            />
          ) : (
            <TextField
              id={question.id}
              type={question.type === "date" ? "date" : "text"}
              label={question.required ? "Tu respuesta" : "Tu respuesta (opcional)"}
              placeholder={question.placeholder}
              maxLength={200}
              value={value}
              error={error}
              onChange={(event) => onAnswer(event.target.value)}
            />
          )}
        </div>
        <div data-gsap-reveal>
          <PrimaryButton pending={pending}>{label}</PrimaryButton>
        </div>
      </form>
    </StepView>
  );
}
