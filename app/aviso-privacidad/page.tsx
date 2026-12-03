import Link from "next/link";

export default function PrivacyNoticePage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-bg px-5 py-10 text-titulo">
      <article className="w-full max-w-xl rounded-3xl border border-white/10 bg-panel p-6 sm:p-8">
        <p className="text-sm font-semibold text-menta">Modo demostración</p>
        <h1 className="mt-2 text-2xl font-bold">Aviso de privacidad</h1>
        <div className="mt-5 space-y-4 text-sm leading-6 text-texto">
          <p>
            Esta versión no consulta SmartCampus, no transmite la cédula y no guarda los datos ingresados.
            La validación y las pantallas son solo una demostración visual.
          </p>
          <p>
            No ingreses información personal real. Antes de habilitar el servicio real, esta página debe
            enlazarse a la política oficial y configurarse una conexión segura con el sistema institucional.
          </p>
        </div>
        <Link
          href="/"
          className="mt-7 inline-flex rounded-xl bg-menta px-5 py-3 text-sm font-bold text-menta-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta"
        >
          Volver al inicio
        </Link>
      </article>
    </main>
  );
}
