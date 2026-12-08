import type {
  Intento,
  IntentoParaGuardar,
  QuizInterno,
  QuizParaGuardar,
  ResumenQuiz,
} from "../tipos";

/**
 * Contrato de persistencia. El servicio no sabe si detrás hay MongoDB o memoria.
 * Es la misma idea de capas que vimos con servicios y controladores.
 */
export interface RepositorioRepaso {
  crearQuiz(datos: QuizParaGuardar): Promise<QuizInterno>;
  obtenerQuiz(id: string): Promise<QuizInterno | null>;
  listarQuizzes(): Promise<ResumenQuiz[]>;
  crearIntento(datos: IntentoParaGuardar): Promise<Intento>;
  actualizarMejorPuntaje(quizId: string, puntaje: number): Promise<void>;
}
