import type { IconName } from "@/components/ui/Icon";
import { requestQuestions } from "@/lib/request-questions";
import { requestTypes, type RequestQuestion } from "@/lib/request-types";
import { uniajcCampuses } from "@/lib/uniajc-campuses";

export const roles = [
  { value: "estudiante", label: "Estudiante", icon: "estudiante" },
  { value: "docente", label: "Docente", icon: "docente" },
  { value: "administrativo", label: "Administrativo", icon: "administrativo" },
  { value: "egresado", label: "Egresado", icon: "egresado" },
] as const satisfies readonly { value: string; label: string; icon: IconName }[];

export type Role = (typeof roles)[number]["value"];

/** "virtual" cubre a quien no está en una sede (p. ej. UVI Live). */
export const VIRTUAL_CAMPUS = { id: "virtual", name: "Virtual / fuera de sede" } as const;
export const campusOptions = [...uniajcCampuses.map(({ id, name }) => ({ id, name })), VIRTUAL_CAMPUS];
export type CampusId = (typeof campusOptions)[number]["id"];

export type FlowQuestion = RequestQuestion;

export type FlowForm = {
  id: string;
  title: string;
  icon: IconName;
  /** Preguntas en orden, una por pantalla (sin la calificación). */
  questions: FlowQuestion[];
  /** Si el formulario termina con caritas (tocar = enviar). */
  withRating: boolean;
  /** Roles que ven esta opción; vacío = todos. */
  audience: Role[];
};

const icons: Record<string, IconName> = {
  "soporte-atencion": "soporte",
  saloneo: "saloneo",
  "deep-training": "formacion",
  "uvi-live": "live",
  "taller-expres": "taller",
  "preparacion-vida-universitaria": "pvu",
  otro: "otro",
  asistencia: "asistencia",
};

function toForm(id: string, title: string, audience: Role[] = []): FlowForm {
  const all = (requestQuestions[id] ?? []).flatMap((section) => section.questions);
  return {
    id,
    title,
    icon: icons[id] ?? "otro",
    questions: all.filter((question) => question.id !== "rating"),
    withRating: all.some((question) => question.id === "rating"),
    audience,
  };
}

export const forms: FlowForm[] = [
  toForm("asistencia", "Registrar asistencia", ["docente", "administrativo"]),
  ...requestTypes.filter(({ id }) => id !== "otro").map(({ id, title }) => toForm(id, title)),
  toForm("otro", "Otra cosa"),
];

export function formsFor(role: Role) {
  return forms.filter((form) => form.audience.length === 0 || form.audience.includes(role));
}

export function getForm(id: string) {
  return forms.find((form) => form.id === id) ?? null;
}

export const UVINAUTA_URL = "https://www.uniajc.edu.co/uvinauta/";

export const isRole = (value: unknown): value is Role =>
  typeof value === "string" && roles.some((role) => role.value === value);
export const isDocument = (value: unknown): value is string =>
  typeof value === "string" && /^\d{6,10}$/.test(value);
export const isEmail = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isCampus = (value: unknown): value is CampusId =>
  typeof value === "string" && campusOptions.some((campus) => campus.id === value);

// ---------- Cierre de turno (equipo) ----------
// TODO: reemplazar por la lista real del equipo y las salas (o leerlas de un flujo de Power Automate).
export const integrantes = ["Integrante 1", "Integrante 2", "Integrante 3"] as const;
export const salas = ["Sala UVI Norte", "Sala UVI Sur", "Estación UVI"] as const;
export const modalidadesCierre = [
  { value: "presencial", label: "Presencial", icon: "saloneo" },
  { value: "uvilive", label: "UVI Live", icon: "live" },
] as const satisfies readonly { value: string; label: string; icon: IconName }[];
