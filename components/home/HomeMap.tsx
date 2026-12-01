const roles = [
  { value: "estudiante", label: "Estudiante" },
  { value: "docente", label: "Docente" },
  { value: "administrativo", label: "Administrativo" },
  { value: "egresado", label: "Egresado" },
] as const;

<<<<<<< HEAD
const HomeMap = () => {
=======
const fieldClass =
  "mb-2.5 rounded-[10px] border-2 border-white bg-input p-2.5 text-base text-titulo placeholder:text-texto/70 transition-colors focus-visible:border-texto focus-visible:outline-none";
const labelClass = "w-full pl-2.5 text-left text-[0.8rem]";

export default function HomeMap() {
>>>>>>> c5da9a3ba9d0a25ed6c69bcdc0309457b10bfda9
  return (
    <main className="w-full max-w-md">
      <section className="mx-auto grid h-full gap-4 p-[35px]">
        <h1 className="text-center text-2xl font-semibold text-titulo">Tu espacio digital</h1>

<<<<<<< HEAD
      <option value="">Selecciona tu rol</option>
      <option value="cat">
        <span className="icon" aria-hidden="true">🐱</span>
        <span className="option-label">Cat</span>
      </option>
      <option value="dog">
        <span className="icon" aria-hidden="true">🐶</span>
        <span className="option-label">Dog</span>
      </option>
    </select>
        <button>Empezar</button>
=======
        <form className="grid gap-2.5">
          <label htmlFor="document-id" className={labelClass}>
            ID/Cédula
          </label>
          <input
            id="document-id"
            name="documentId"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6,10}"
            title="Ingresa entre 6 y 10 dígitos, sin puntos ni espacios"
            placeholder="0000000000"
            autoComplete="off"
            required
            className={fieldClass}
          />
>>>>>>> c5da9a3ba9d0a25ed6c69bcdc0309457b10bfda9

          <label htmlFor="university-role" className={labelClass}>
            Rol Universitario
          </label>
          <select id="university-role" name="role" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              Selecciona tu rol
            </option>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="mx-auto mt-10 w-[90%] cursor-pointer rounded-[15px] bg-boton p-2.5 text-base font-medium text-texto transition-colors hover:text-titulo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-texto"
          >
            Empezar
          </button>
        </form>

        <p className="text-center text-[0.8rem]">
          Al continuar, aceptas que la información se almacene de forma cifrada en la memoria de tu terminal.
        </p>
      </section>
    </main>
  );
}
