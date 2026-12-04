import type { CampusId, Role } from "@/lib/registro/catalog";

/** Pasos del flujo. "q:N" = pregunta N del formulario elegido. */
export type Step = "identificacion" | "datos" | "tipo" | `q:${number}` | "satisfaccion" | "listo" | "error";

export type FlowState = {
  /** Pila de pasos; el último es el actual. Su largo se refleja en ?paso= (nunca datos personales). */
  history: Step[];
  /** Dirección del último cambio de paso: 1 avanza, -1 retrocede (anima la entrada). */
  direction: 1 | -1;
  sede: CampusId | null;
  rol: Role | null;
  documento: string;
  consentimiento: boolean;
  datosBasicos: { nombre: string; correo: string } | null;
  formulario: string | null;
  respuestas: Record<string, string>;
  calificacion: number | null;
  idRegistro: string | null;
};

export type FlowAction =
  | { type: "push"; step: Step }
  | { type: "truncate"; length: number }
  | { type: "finish"; idRegistro: string }
  | { type: "reset" }
  | { type: "patch"; patch: Partial<Omit<FlowState, "history">> }
  | { type: "answer"; id: string; value: string };

export const initialState: FlowState = {
  history: ["identificacion"],
  direction: 1,
  sede: null,
  rol: null,
  documento: "",
  consentimiento: false,
  datosBasicos: null,
  formulario: null,
  respuestas: {},
  calificacion: null,
  idRegistro: null,
};

export function reducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "push":
      return { ...state, direction: 1, history: [...state.history, action.step] };
    case "truncate":
      return { ...state, direction: -1, history: state.history.slice(0, Math.max(1, action.length)) };
    case "finish":
      // Al terminar se borran los datos personales de la memoria; solo queda la sede.
      return { ...initialState, sede: state.sede, history: ["listo"], idRegistro: action.idRegistro };
    case "reset":
      return { ...initialState, sede: state.sede };
    case "patch":
      return { ...state, ...action.patch };
    case "answer":
      return { ...state, respuestas: { ...state.respuestas, [action.id]: action.value } };
  }
}
