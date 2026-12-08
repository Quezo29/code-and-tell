import { randomUUID } from "node:crypto";
import type { Intento, IntentoParaGuardar, QuizInterno, QuizParaGuardar, ResumenQuiz } from "../tipos";
import type { RepositorioRepaso } from "./repositorio";

/**
 * Adaptador para demo sin base de datos.
 * Mantiene el mismo contrato que MongoDB; la app no cambia una línea.
 */
export class RepositorioMemoria implements RepositorioRepaso {
  private quizzes: QuizInterno[] = [];
  private intentos: Intento[] = [];

  async crearQuiz(datos: QuizParaGuardar): Promise<QuizInterno> {
    const quiz: QuizInterno = {
      ...datos,
      id: randomUUID(),
      creadoEn: new Date().toISOString(),
      mejorPuntaje: null,
    };
    this.quizzes.unshift(quiz);
    return quiz;
  }

  async obtenerQuiz(id: string): Promise<QuizInterno | null> {
    return this.quizzes.find((quiz) => quiz.id === id) ?? null;
  }

  async listarQuizzes(): Promise<ResumenQuiz[]> {
    return this.quizzes.map((quiz) => ({
      id: quiz.id,
      tema: quiz.tema,
      cantidad: quiz.preguntas.length,
      fuente: quiz.fuente,
      creadoEn: quiz.creadoEn,
      mejorPuntaje: quiz.mejorPuntaje,
    }));
  }

  async crearIntento(datos: IntentoParaGuardar): Promise<Intento> {
    const intento: Intento = {
      ...datos,
      id: randomUUID(),
      creadoEn: new Date().toISOString(),
    };
    this.intentos.push(intento);
    return intento;
  }

  async actualizarMejorPuntaje(quizId: string, puntaje: number): Promise<void> {
    const quiz = this.quizzes.find((item) => item.id === quizId);
    if (quiz && (quiz.mejorPuntaje === null || puntaje > quiz.mejorPuntaje)) {
      quiz.mejorPuntaje = puntaje;
    }
  }
}
