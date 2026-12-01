const roles = [
  { value: "estudiante", label: "Estudiante" },
  { value: "docente", label: "Docente" },
  { value: "administrativo", label: "Administrativo" },
  { value: "egresado", label: "Egresado" },
] as const;

const fieldClass =
  "h-12 w-full rounded-xl border border-white/65 bg-input text-sm text-titulo placeholder:text-titulo/75 transition-all focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20";

export default function HomeMap() {
  return (
    <main className="min-h-svh bg-frame pl-6 pr-3 pt-2 pb-4 sm:pl-0 sm:pr-0 sm:pt-0 sm:pb-0 flex flex-col">
        {/* Contenedor principal oscuro */}
        <section className="flex flex-1 flex-col justify-center bg-bg px-6 py-12 sm:px-8">
          <div className="mx-auto w-full max-w-[330px]">
            <h1 className="mb-8 text-center text-[22px] font-bold tracking-tight text-titulo sm:text-2xl">
              Tu espacio digital
            </h1>

            <form className="w-full">
              {/* Campo ID / Cédula */}
              <div className="mb-5">
                <label
                  htmlFor="document-id"
                  className="mb-2 block text-[13px] font-semibold text-titulo"
                >
                  ID / Cédula
                </label>
                <div className="relative">
                  {/* Icono Carnet/Credencial */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-[19px] -translate-y-1/2 text-icono"
                  >
                    <path
                      d="M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <rect
                      x="9"
                      y="3"
                      width="6"
                      height="4"
                      rx="1"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="9"
                      cy="12"
                      r="1.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M6.5 16.5c.4-1.3 1.2-2 2.5-2s2.1.7 2.5 2M14 12h3.5M14 15.5h3.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    id="document-id"
                    name="documentId"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9\-]{6,12}"
                    title="Ingresa tu número de identificación"
                    placeholder="0-0000-0000"
                    autoComplete="off"
                    required
                    className={`${fieldClass} pl-11 pr-3.5 tracking-wide`}
                  />
                </div>
              </div>

              {/* Campo Rol Universitario */}
              <div>
                <label
                  htmlFor="university-role"
                  className="mb-2 block text-[13px] font-semibold text-titulo"
                >
                  Rol Universitario
                </label>
                <div className="relative">
                  {/* Icono Maletín */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-[19px] -translate-y-1/2 text-icono"
                  >
                    <rect
                      x="3"
                      y="7.5"
                      width="18"
                      height="12.5"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M8.5 7.5V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5v2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                  <select
                    id="university-role"
                    name="role"
                    required
                    defaultValue=""
                    className={`${fieldClass} cursor-pointer appearance-none pl-11 pr-11`}
                  >
                    <option value="" disabled className="bg-bg text-texto">
                      Selecciona tu rol
                    </option>
                    {roles.map((role) => (
                      <option
                        key={role.value}
                        value={role.value}
                        className="bg-bg text-titulo"
                      >
                        {role.label}
                      </option>
                    ))}
                  </select>
                  {/* Flecha circular derecha */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute right-3.5 top-1/2 size-[21px] -translate-y-1/2 text-titulo"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                    <path
                      d="m8.5 10.5 3.5 3.5 3.5-3.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Botón Empezar */}
              <button
                type="submit"
                className="mx-auto mt-16 flex h-12 w-[88%] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/25 bg-boton text-sm font-semibold text-titulo transition-colors hover:bg-boton/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Empezar
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-[18px]"
                >
                  <path
                    d="M4 12h15m-5.5-5.5L19 12l-5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>

            {/* Nota legal inferior */}
            <p className="mx-auto mt-4 max-w-[275px] text-center text-[11px] leading-[1.45] text-texto">
              Al continuar, aceptas que la información se almacene de forma
              cifrada en la memoria de tu terminal.
            </p>
          </div>
        </section>
    </main>
  );
}