/** @type {Record<string, import("./request-types").RequestQuestionSection[]>} */
export const requestQuestions = {
  "soporte-atencion": [
    {
      category: "Información de atención",
      questions: [
        {
          id: "modality",
          label: "Tipo de atención",
          type: "radio",
          required: true,
          options: [
            { value: "virtual", label: "Virtual" },
            { value: "presencial", label: "Presencial" },
          ],
        },
        {
          id: "service",
          label: "Tipo de servicio",
          type: "select",
          required: true,
          options: [
            { value: "orientacion", label: "Orientación académica" },
            { value: "soporte", label: "Soporte tecnológico" },
            { value: "solicitud", label: "Solicitud especial" },
          ],
        },
        {
          id: "details",
          label: "¿Cuál es tu dificultad o solicitud?",
          type: "textarea",
          required: true,
          placeholder: "Cuéntanos brevemente...",
        },
        {
          id: "resolved",
          label: "¿Se resolvió tu solicitud?",
          type: "radio",
          required: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "No" },
          ],
        },
      ],
    },
    {
      category: "Calificación del servicio",
      questions: [
        {
          id: "rating",
          label: "¿Cómo calificas la atención recibida?",
          type: "select",
          required: true,
          options: [
            { value: "5", label: "5 · Excelente" },
            { value: "4", label: "4 · Buena" },
            { value: "3", label: "3 · Aceptable" },
            { value: "2", label: "2 · Regular" },
            { value: "1", label: "1 · Mala" },
          ],
        },
      ],
    },
  ],
  saloneo: [
    {
      category: "Solicitud de espacio",
      questions: [
        {
          id: "spaceType",
          label: "Espacio que necesitas",
          type: "select",
          required: true,
          options: [
            { value: "salon", label: "Salón" },
            { value: "auditorio", label: "Auditorio" },
            { value: "laboratorio", label: "Laboratorio" },
          ],
        },
        {
          id: "date",
          label: "Fecha de uso",
          type: "date",
          required: true,
        },
        {
          id: "details",
          label: "Cuéntanos qué espacio o apoyo necesitas",
          type: "textarea",
          required: true,
          placeholder: "Incluye horario, cantidad de personas y propósito...",
        },
      ],
    },
  ],
  "deep-training": [
    {
      category: "Actividad de formación",
      questions: [
        {
          id: "program",
          label: "Programa",
          type: "select",
          required: true,
          options: [
            { value: "deep-training", label: "Deep Training" },
            { value: "eco-training", label: "Eco Training" },
          ],
        },
        {
          id: "interest",
          label: "¿Qué actividad te interesa?",
          type: "text",
          required: true,
          placeholder: "Nombre de la actividad",
        },
        {
          id: "details",
          label: "Comentarios adicionales",
          type: "textarea",
          placeholder: "Cuéntanos más...",
        },
      ],
    },
  ],
  "uvi-live": [
    {
      category: "Experiencia de atención",
      questions: [
        {
          id: "modality",
          label: "Tipo de atención",
          type: "radio",
          required: true,
          options: [
            { value: "virtual", label: "Virtual" },
            { value: "presencial", label: "Presencial" },
          ],
        },
        {
          id: "rating",
          label: "Calificación del servicio",
          type: "select",
          required: true,
          options: [
            { value: "5", label: "5 · Excelente" },
            { value: "4", label: "4 · Buena" },
            { value: "3", label: "3 · Aceptable" },
            { value: "2", label: "2 · Regular" },
            { value: "1", label: "1 · Mala" },
          ],
        },
        {
          id: "resolved",
          label: "¿Se resolvió tu solicitud?",
          type: "radio",
          required: true,
          options: [
            { value: "si", label: "Sí" },
            { value: "no", label: "No" },
          ],
        },
        {
          id: "comments",
          label: "Déjanos un comentario",
          type: "textarea",
          placeholder: "Tu opinión nos ayuda a mejorar...",
        },
      ],
    },
  ],
  "taller-expres": [
    {
      category: "Inscripción a taller",
      questions: [
        {
          id: "workshop",
          label: "Taller de interés",
          type: "text",
          required: true,
          placeholder: "Nombre del taller",
        },
        {
          id: "modality",
          label: "Modalidad",
          type: "radio",
          required: true,
          options: [
            { value: "virtual", label: "Virtual" },
            { value: "presencial", label: "Presencial" },
          ],
        },
        {
          id: "details",
          label: "¿Qué información necesitas?",
          type: "textarea",
          placeholder: "Escribe aquí...",
        },
      ],
    },
  ],
  "preparacion-vida-universitaria": [
    {
      category: "Acompañamiento universitario",
      questions: [
        {
          id: "topic",
          label: "Tema de interés",
          type: "select",
          required: true,
          options: [
            { value: "adaptacion", label: "Adaptación a la vida universitaria" },
            { value: "habitos", label: "Hábitos de estudio" },
            { value: "bienestar", label: "Bienestar y orientación" },
          ],
        },
        {
          id: "modality",
          label: "Modalidad de acompañamiento",
          type: "radio",
          required: true,
          options: [
            { value: "virtual", label: "Virtual" },
            { value: "presencial", label: "Presencial" },
          ],
        },
        {
          id: "details",
          label: "¿Cómo podemos acompañarte?",
          type: "textarea",
          required: true,
          placeholder: "Cuéntanos brevemente...",
        },
      ],
    },
  ],
  otro: [
    {
      category: "Cuéntanos qué necesitas",
      questions: [
        {
          id: "service",
          label: "Tipo de atención",
          type: "text",
          required: true,
          placeholder: "Escribe el tipo de atención",
        },
        {
          id: "details",
          label: "Descripción",
          type: "textarea",
          required: true,
          placeholder: "Cuéntanos cómo podemos ayudarte...",
        },
      ],
    },
  ],
  asistencia: [
    {
      category: "Registro de asistencia",
      questions: [
        {
          id: "activity",
          label: "Actividad",
          type: "text",
          required: true,
          placeholder: "Nombre de la actividad",
        },
        {
          id: "details",
          label: "Detalle de asistencia",
          type: "textarea",
          required: true,
          placeholder: "Escribe una observación...",
        },
      ],
    },
  ],
};
