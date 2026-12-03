"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import useGsapEntrance from "@/hooks/useGsapEntrance";
import {
  getCampusById,
  getSavedCampusId,
  saveCampusId,
  subscribeToSavedCampus,
  uniajcCampuses,
  type UniajcCampus,
} from "@/lib/uniajc-campuses";
import type { RequestQuestion, RequestQuestionSection } from "@/lib/request-types";

type ServiceFormProps = {
  title: string;
  kind: "request" | "attendance";
  questions: RequestQuestionSection[];
};

const fieldClassName =
  "h-11 w-full rounded-xl border border-white/20 bg-input px-3 text-sm text-white placeholder:text-texto focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/25";

function QuestionField({ question }: { question: RequestQuestion }) {
  const fieldId = `question-${question.id}`;

  if (question.type === "radio") {
    return (
      <fieldset data-gsap-reveal>
        <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-texto">
          {question.label}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {question.options?.map((option) => (
            <label
              key={option.value}
              className="flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 px-3 text-center text-xs text-white transition-colors has-[:checked]:border-menta has-[:checked]:bg-menta/10 focus-within:ring-2 focus-within:ring-menta"
            >
              <input
                className="sr-only"
                type="radio"
                name={question.id}
                value={option.value}
                required={question.required}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div data-gsap-reveal>
      <label
        htmlFor={fieldId}
        className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-texto"
      >
        {question.label}
      </label>
      {question.type === "textarea" ? (
        <textarea
          id={fieldId}
          name={question.id}
          required={question.required}
          rows={4}
          placeholder={question.placeholder}
          className="w-full resize-y rounded-xl border border-white/20 bg-input px-3 py-2.5 text-sm leading-5 text-white placeholder:text-texto focus-visible:border-menta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta/25"
        />
      ) : question.type === "select" ? (
        <select
          id={fieldId}
          name={question.id}
          required={question.required}
          defaultValue=""
          className={fieldClassName}
        >
          <option value="" disabled>
            Selecciona una opción
          </option>
          {question.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={fieldId}
          name={question.id}
          type={question.type}
          required={question.required}
          placeholder={question.placeholder}
          className={fieldClassName}
        />
      )}
    </div>
  );
}

export default function ServiceForm({ title, kind, questions }: ServiceFormProps) {
  const scope = useGsapEntrance<HTMLElement>();
  const [submitted, setSubmitted] = useState(false);
  const [isEditingCampus, setIsEditingCampus] = useState(false);
  const [submittedCampus, setSubmittedCampus] = useState("");
  const savedCampusId = useSyncExternalStore(
    subscribeToSavedCampus,
    getSavedCampusId,
    () => "",
  );
  const selectedCampus: UniajcCampus | null = getCampusById(savedCampusId);

  function handleCampusChange(campusId: string) {
    const campus = getCampusById(campusId);
    saveCampusId(campus?.id ?? null);
    setIsEditingCampus(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSubmittedCampus(String(formData.get("campus") ?? ""));
    setSubmitted(true);
  }

  return (
    <main ref={scope} className="min-h-svh bg-bg px-5 py-8 text-titulo sm:px-8 sm:py-12">
      <section className="mx-auto w-full max-w-[620px]">
        <Link
          data-gsap-reveal
          href={kind === "request" ? "/solicitud" : "/administrativo"}
          className="mb-8 inline-flex items-center gap-2 text-sm text-texto transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-menta"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
            <path d="M19 12H5m6 6-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver
        </Link>

        <div data-gsap-reveal className="mb-7">
          <span className="mb-3 inline-flex rounded-full bg-panel px-3 py-1.5 text-xs font-medium text-menta">
            {kind === "request" ? "Solicitud" : "Asistencia"}
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-texto">
            Completa la información para continuar. Esta vista es una demostración y no enviará tus respuestas.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-white/10 bg-panel p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-texto">
              Sede asociada:{" "}
              <span className="text-menta">{selectedCampus?.name ?? "Por seleccionar"}</span>
            </p>
            {selectedCampus && !isEditingCampus && (
              <button
                type="button"
                onClick={() => setIsEditingCampus(true)}
                className="text-xs font-semibold text-menta underline decoration-menta/50 underline-offset-4"
              >
                Cambiar
              </button>
            )}
          </div>
          {(!selectedCampus || isEditingCampus) && (
            <div>
              <label htmlFor="service-campus" className="mb-2 block text-sm font-semibold">
                Selecciona tu sede
              </label>
              <select
                id="service-campus"
                value={selectedCampus?.id ?? ""}
                onChange={(event) => handleCampusChange(event.target.value)}
                required
                className={fieldClassName}
              >
                <option value="">Elige una sede</option>
                {uniajcCampuses.map((campus) => (
                  <option key={campus.id} value={campus.id}>
                    {campus.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <input type="hidden" name="campus" value={selectedCampus?.name ?? ""} />

          {questions.map((section) => (
            <fieldset key={section.category} className="space-y-4">
              <legend className="mb-3 text-[10px] font-bold tracking-[0.16em] text-menta">
                {section.category.toLocaleUpperCase("es-CO")}
              </legend>
              {section.questions.map((question) => (
                <QuestionField key={question.id} question={question} />
              ))}
            </fieldset>
          ))}

          {submitted && (
            <p role="status" className="rounded-xl border border-menta/20 bg-menta/10 px-4 py-3 text-sm text-menta">
              Vista previa completada.{" "}
              {submittedCampus ? `Sede asociada: ${submittedCampus}, guardada durante esta sesión. ` : ""}
              Las respuestas no se enviaron ni se guardaron.
            </p>
          )}

          <button
            data-gsap-reveal
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-menta px-5 text-sm font-bold text-menta-ink transition-colors hover:bg-menta/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta"
          >
            Enviar {kind === "request" ? "solicitud" : "asistencia"} (demo)
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </section>
    </main>
  );
}
