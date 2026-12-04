import type { Metadata } from "next";

export const metadata: Metadata = { title: "Aviso de privacidad | UVI FORMS" };

export default function PrivacyNoticePage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center px-5 py-10 text-titulo">
      <div aria-hidden="true" className="app-backdrop" />
      <article className="relative z-10 w-full max-w-xl rounded-[28px] border border-white/[0.07] bg-card p-6 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] sm:p-10">
        <p className="text-sm font-semibold text-menta">Versión de prueba</p>
        <h1 className="mt-2 text-2xl font-bold">Aviso de privacidad</h1>
        <div className="mt-5 space-y-4 text-sm leading-6 text-texto">
          <p>
            Usamos tu rol y tu número de documento solo para validar que perteneces a la UNIAJC y para
            registrar la atención que recibiste. En pantalla nunca mostramos tus datos personales.
          </p>
          <p>
            Si permites la ubicación, la usamos únicamente en tu navegador para elegir la sede más cercana. No
            enviamos ni guardamos tu ubicación; solo se registra el nombre de la sede.
          </p>
          <p>
            Esta versión aún no está conectada a los sistemas institucionales. Antes de habilitar el servicio
            real, este texto se reemplazará por la política oficial de tratamiento de datos (Ley 1581 de 2012).
          </p>
        </div>
        <p className="mt-7 text-xs text-texto">Puedes cerrar esta pestaña para volver a tu registro.</p>
      </article>
    </main>
  );
}
