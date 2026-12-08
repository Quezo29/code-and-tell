export const CANTIDADES = [3, 5, 8] as const;
export type Cantidad = (typeof CANTIDADES)[number];

export type FuenteGeneracion = "modelo" | "local";
export type Persistencia = "mongodb" | "memoria";

export interface EntradaQuiz {
  tema: string;
  apuntes: string;
  cantidad: Cantidad;
}

export interface PreguntaInterna {
  id: string;
  enunciado: string;
  opciones: string[];
  indiceCorrecto: number;
  explicacion: string;
}

export interface QuizInterno {
  id: string;
  tema: string;
  apuntes: string;
  preguntas: PreguntaInterna[];
  fuente: FuenteGeneracion;
  creadoEn: string;
  mejorPuntaje: number | null;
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

export type QuizParaGuardar = Omit<QuizInterno, "id" | "creadoEn" | "mejorPuntaje">;
export type IntentoParaGuardar = Omit<Intento, "id" | "creadoEn">;
