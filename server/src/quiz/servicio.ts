import { ApiError } from "../apiError";
import type { GeneradorPreguntas } from "../generador/generador";
import type { RepositorioRepaso } from "../repositorio/repositorio";
import type {
  QuizInterno,
  QuizPublico,
  ResumenQuiz,
  ResultadoIntento,
} from "../tipos";
import { validarEntradaQuiz, validarRespuestas } from "./validacion";

/**
 * Vista pública: nunca incluye indiceCorrecto ni explicacion.
 * Si el navegador no recibe la respuesta, no hay forma de hacer trampa.
 */
export function aQuizPublico(quiz: QuizInterno): QuizPublico {
  return {
    id: quiz.id,
    tema: quiz.tema,
    cantidad: quiz.preguntas.length,
    preguntas: quiz.preguntas.map((pregunta) => ({
      id: pregunta.id,
      enunciado: pregunta.enunciado,
      opciones: [...pregunta.opciones],
    })),
    fuente: quiz.fuente,
    creadoEn: quiz.creadoEn,
    mejorPuntaje: quiz.mejorPuntaje,
  };
}

export class ServicioRepaso {
  constructor(
    private readonly repo: RepositorioRepaso,
    private readonly generador: GeneradorPreguntas,
  ) {}

  async crearQuiz(body: unknown): Promise<QuizPublico> {
    const entrada = validarEntradaQuiz(body);
    const { preguntas, fuente } = await this.generador.generar(entrada);
    const quiz = await this.repo.crearQuiz({
      tema: entrada.tema,
      apuntes: entrada.apuntes,
      preguntas,
      fuente,
    });
    return aQuizPublico(quiz);
  }

  async listarQuizzes(): Promise<ResumenQuiz[]> {
    return this.repo.listarQuizzes();
  }

  async obtenerQuiz(id: string): Promise<QuizPublico> {
    const quiz = await this.repo.obtenerQuiz(id);
    if (!quiz) throw new ApiError(404, "No existe un quiz con ese id.");
    return aQuizPublico(quiz);
  }

  async responder(id: string, body: unknown): Promise<ResultadoIntento> {
    const quiz = await this.repo.obtenerQuiz(id);
    if (!quiz) throw new ApiError(404, "No existe un quiz con ese id.");

    const respuestas = validarRespuestas(body, quiz.preguntas.length);
    const retroalimentacion = quiz.preguntas.map((pregunta, indice) => ({
      indice,
      correcta: respuestas[indice] === pregunta.indiceCorrecto,
      indiceCorrecto: pregunta.indiceCorrecto,
      explicacion: pregunta.explicacion,
    }));

    const correctas = retroalimentacion.filter((item) => item.correcta).length;
    const total = quiz.preguntas.length;
    const puntaje = Math.round((correctas / total) * 100);

    const intento = await this.repo.crearIntento({
      quizId: quiz.id,
      respuestas,
      correctas,
      total,
      puntaje,
    });

    await this.repo.actualizarMejorPuntaje(quiz.id, puntaje);

    return {
      intento,
      retroalimentacion,
      quiz: aQuizPublico({
        ...quiz,
        mejorPuntaje: Math.max(quiz.mejorPuntaje ?? 0, puntaje),
      }),
    };
  }
}
