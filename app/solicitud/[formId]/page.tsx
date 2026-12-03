import { Suspense } from "react";
import Link from "next/link";
import ServiceForm from "@/components/forms/ServiceForm";
import { requestTypes } from "@/lib/request-types";
import { requestQuestions } from "@/lib/request-questions";

export function generateStaticParams() {
  return requestTypes.map(({ id }) => ({ formId: id }));
}

export default function RequestTypePage({
  params,
}: PageProps<"/solicitud/[formId]">) {
  return (
    <Suspense fallback={<p className="min-h-svh bg-bg p-8 text-texto">Cargando formulario...</p>}>
      <RequestTypeContent params={params} />
    </Suspense>
  );
}

async function RequestTypeContent({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = await params;
  const requestType = requestTypes.find((form) => form.id === formId);

  if (!requestType) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-bg px-5 py-10 text-titulo">
        <section className="max-w-md text-center">
          <h1 className="text-2xl font-bold">Formulario no disponible</h1>
          <p className="mt-3 text-sm text-texto">
            El formulario solicitado no está en la lista de opciones.
          </p>
          <Link
            href="/solicitud"
            className="mt-6 inline-flex rounded-xl bg-menta px-5 py-3 text-sm font-bold text-menta-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta"
          >
            Volver a formularios
          </Link>
        </section>
      </main>
    );
  }

  return (
    <ServiceForm
      title={requestType.title}
      kind="request"
      questions={requestQuestions[formId]}
    />
  );
}
