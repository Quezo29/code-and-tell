export const CANTIDADES = [3, 5, 8] as const;
export type Cantidad = (typeof CANTIDADES)[number];

export type FuenteGeneracion = "modelo" | "local";
export type Persistencia = "mongodb" | "memoria";

export interface EntradaQuiz {
  tema: string;
  apuntes: string;
  cantidad: Cantidad;
}

export interface PreguntaPublica {
  id: string;
  enunciado: string;
  opciones: string[];
}

export interface QuizPublico {
  id: string;
  tema: string;
  cantidad: number;
  preguntas: PreguntaPublica[];
  fuente: FuenteGeneracion;
  creadoEn: string;
  mejorPuntaje: number | null;
}

export interface ResumenQuiz {
  id: string;
  tema: string;
  cantidad: number;
  fuente: FuenteGeneracion;
  creadoEn: string;
  mejorPuntaje: number | null;
}

export interface Intento {
  id: string;
  quizId: string;
  respuestas: number[];
  correctas: number;
  total: number;
  puntaje: number;
  creadoEn: string;
}

export interface Retroalimentacion {
  indice: number;
  correcta: boolean;
  indiceCorrecto: number;
  explicacion: string;
}

export interface ResultadoIntento {
  intento: Intento;
  retroalimentacion: Retroalimentacion[];
  quiz: QuizPublico;
}

export interface Salud {
  estado: string;
  servicio: string;
  persistencia: Persistencia;
  generador: FuenteGeneracion;
  hora: string;
}

export const ETIQUETAS_FUENTE: Record<FuenteGeneracion, string> = {
  modelo: "modelo de IA",
  local: "generador local",
};
