"use server";

import { timingSafeEqual } from "node:crypto";
import { checkBotId } from "botid/server";
import {
  getForm,
  isCampus,
  isDocument,
  isEmail,
  isRole,
  integrantes,
  salas,
  type CampusId,
  type Role,
} from "./catalog";

/*
 * Capa de servidor entre el navegador y Power Automate.
 * - El navegador solo envía rol + documento + respuestas, y solo recibe "encontrado" u "ok".
 * - Power Automate consulta Smart Campus y guarda la fila en el Excel; nunca devuelve datos personales.
 * - Las URL de los flujos son secretas (llevan firma): solo viven en variables de entorno del servidor.
 * - Sin variables configuradas, todo funciona en modo demo con respuestas simuladas.
 *
 * Antibots: Vercel BotID en cada acción (esHumano). El límite de intentos por IP se configura como
 * regla del firewall de Vercel (ver docs/despliegue-vercel.md), porque en serverless no hay memoria compartida.
 */

const TIMEOUT_MS = 10_000;

/**
 * Vercel BotID. Fuera de Vercel (desarrollo, `pnpm start` local) no hay BotID y se deja pasar.
 * En Vercel, si la verificación falla se bloquea (fail-closed): mejor un error visible que abrir la puerta.
 */
async function esHumano() {
  if (!process.env.VERCEL) return true;
  try {
    const { isBot, isVerifiedBot } = await checkBotId();
    return !isBot || isVerifiedBot;
  } catch (error) {
    console.error("[botid] verificación fallida", error);
    return false;
  }
}

type FlowResult<T> = { ok: true; data: T } | { ok: false };

async function callFlow<T>(url: string | undefined, body: unknown, mock: () => T): Promise<FlowResult<T>> {
  if (!url) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { ok: true, data: mock() };
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return { ok: false };
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return { ok: false };
  }
}

/** Fecha y franja según la hora de Colombia: el usuario no las responde. */
function timestamp() {
  const now = new Date();
  const hour = Number(
    new Intl.DateTimeFormat("es-CO", { hour: "numeric", hour12: false, timeZone: "America/Bogota" }).format(now),
  );
  const franja = hour < 12 ? "manana" : hour < 18 ? "tarde" : "noche";
  return { fechaHora: now.toISOString(), franja };
}

const clean = (value: unknown, max = 500) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// ---------- Paso 1: validar documento ----------

export type LookupResult = { status: "ok"; encontrado: boolean } | { status: "invalid" } | { status: "error" };

export async function validarDocumento(input: { rol: unknown; documento: unknown; consentimiento: unknown }): Promise<LookupResult> {
  if (!isRole(input.rol) || !isDocument(input.documento) || input.consentimiento !== true) {
    return { status: "invalid" };
  }
  if (!(await esHumano())) return { status: "error" };
  // Administrativos no están en Smart Campus: van directo a la ruta de datos básicos.
  if (input.rol === "administrativo") return { status: "ok", encontrado: false };

  const result = await callFlow<{ encontrado?: unknown }>(
    process.env.PA_VALIDAR_URL,
    { rol: input.rol, documento: input.documento },
    // Demo: los documentos que terminan en 000 simulan "no encontrado".
    () => ({ encontrado: !input.documento!.toString().endsWith("000") }),
  );
  if (!result.ok) return { status: "error" };
  return { status: "ok", encontrado: result.data.encontrado === true };
}

// ---------- Registro final ----------

export type RegistroInput = {
  rol: Role;
  documento: string;
  consentimiento: boolean;
  sede: CampusId;
  formulario: string;
  respuestas: Record<string, string>;
  calificacion: number | null;
  datosBasicos?: { nombre: string; correo: string };
};

export type RegistroResult = { status: "ok"; idRegistro: string } | { status: "invalid" } | { status: "error" };

export async function registrar(input: RegistroInput): Promise<RegistroResult> {
  if (!(await esHumano())) return { status: "error" };
  const form = getForm(clean(input.formulario, 60));
  if (
    !form ||
    !isRole(input.rol) ||
    !isDocument(input.documento) ||
    input.consentimiento !== true ||
    !isCampus(input.sede) ||
    (form.audience.length > 0 && !form.audience.includes(input.rol))
  ) {
    return { status: "invalid" };
  }

  // Solo se aceptan las preguntas del formulario, con sus opciones válidas.
  const respuestas: Record<string, string> = {};
  for (const question of form.questions) {
    const value = clean(input.respuestas?.[question.id], question.type === "textarea" ? 1000 : 200);
    if (question.options && value && !question.options.some((option) => option.value === value)) {
      return { status: "invalid" };
    }
    if (question.required && !value) return { status: "invalid" };
    if (value) respuestas[question.id] = value;
  }

  const calificacion = form.withRating ? Number(input.calificacion) : null;
  if (form.withRating && !(Number.isInteger(calificacion) && calificacion! >= 1 && calificacion! <= 5)) {
    return { status: "invalid" };
  }

  let datosBasicos: RegistroInput["datosBasicos"];
  if (input.datosBasicos) {
    const nombre = clean(input.datosBasicos.nombre, 120);
    const correo = clean(input.datosBasicos.correo, 120);
    if (nombre.length < 3 || !isEmail(correo)) return { status: "invalid" };
    datosBasicos = { nombre, correo };
  }

  const result = await callFlow<{ ok?: unknown; idRegistro?: unknown }>(
    process.env.PA_REGISTRAR_URL,
    {
      ...timestamp(),
      rol: input.rol,
      documento: input.documento,
      sede: input.sede,
      formulario: form.id,
      respuestas,
      calificacion,
      datosBasicos: datosBasicos ?? null,
    },
    () => ({ ok: true, idRegistro: `DEMO-${Date.now().toString(36).toUpperCase()}` }),
  );
  if (!result.ok || result.data.ok !== true) return { status: "error" };
  return { status: "ok", idRegistro: clean(result.data.idRegistro, 40) || "UVI" };
}

// ---------- Cierre de turno (equipo) ----------

/** El PIN se valida en el servidor en cada envío: no hay sesión que guardar. */
function pinValido(pin: unknown) {
  const expected = process.env.CIERRE_PIN ?? (process.env.NODE_ENV !== "production" ? "123456" : undefined);
  if (!expected || typeof pin !== "string") return false;
  const a = Buffer.from(pin);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verificarPin(pin: unknown): Promise<{ status: "ok" | "denied" }> {
  if (!(await esHumano())) return { status: "denied" };
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { status: pinValido(pin) ? "ok" : "denied" };
}

export type CierreInput = {
  pin: string;
  modalidad: "presencial" | "uvilive";
  integrante: string;
  sala: string;
  salonesVisitados: number;
  personasAtendidas: number;
};

export async function registrarCierre(input: CierreInput): Promise<{ status: "ok" | "denied" | "invalid" | "error" }> {
  if (!(await esHumano())) return { status: "denied" };
  if (!pinValido(input.pin)) return { status: "denied" };
  const integrante = (integrantes as readonly string[]).includes(input.integrante) ? input.integrante : "";
  const sala = (salas as readonly string[]).includes(input.sala) ? input.sala : "";
  const enteroValido = (value: unknown) => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 999;
  if (
    !["presencial", "uvilive"].includes(input.modalidad) ||
    !integrante ||
    !sala ||
    !enteroValido(input.salonesVisitados) ||
    !enteroValido(input.personasAtendidas)
  ) {
    return { status: "invalid" };
  }
  // Un solo flujo ("UVI - Cerrar Turno") para ambas modalidades: la modalidad va en la fila.
  const result = await callFlow<{ ok?: unknown }>(
    process.env.PA_CIERRE_URL,
    { ...timestamp(), modalidad: input.modalidad, integrante, sala, salonesVisitados: input.salonesVisitados, personasAtendidas: input.personasAtendidas },
    () => ({ ok: true }),
  );
  return result.ok && result.data.ok === true ? { status: "ok" } : { status: "error" };
}
