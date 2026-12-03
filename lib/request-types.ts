export type RequestType = {
  id: string;
  title: string;
  description: string;
};

export type RequestQuestionOption = {
  value: string;
  label: string;
};

export type RequestQuestion = {
  id: string;
  label: string;
  type: "text" | "date" | "select" | "radio" | "textarea";
  required?: boolean;
  placeholder?: string;
  options?: RequestQuestionOption[];
};

export type RequestQuestionSection = {
  category: string;
  questions: RequestQuestion[];
};

export const requestTypes: RequestType[] = [
  {
    id: "soporte-atencion",
    title: "Soporte y atención",
    description: "Recibe orientación y ayuda para tus solicitudes académicas.",
  },
  {
    id: "saloneo",
    title: "Saloneo",
    description: "Solicita apoyo para la gestión de espacios y salones.",
  },
  {
    id: "deep-training",
    title: "Deep Training / Eco Training",
    description: "Conoce las actividades de formación y bienestar disponibles.",
  },
  {
    id: "uvi-live",
    title: "Fui atendido UVI-LIVE",
    description: "Cuéntanos cómo fue tu experiencia de atención.",
  },
  {
    id: "taller-expres",
    title: "Taller exprés",
    description: "Inscríbete o solicita información sobre talleres breves.",
  },
  {
    id: "preparacion-vida-universitaria",
    title: "PVU | Preparación para la Vida Universitaria",
    description: "Encuentra acompañamiento para tu inicio en la vida universitaria.",
  },
  {
    id: "otro",
    title: "Otro",
    description: "Cuéntanos si necesitas un tipo de atención diferente.",
  },
];
