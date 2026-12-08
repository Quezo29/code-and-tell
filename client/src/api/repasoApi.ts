import type {
  EntradaQuiz,
  QuizPublico,
  ResumenQuiz,
  ResultadoIntento,
  Salud,
} from "../types";

const BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body) headers["Content-Type"] = "application/json";
  if (init?.headers) Object.assign(headers, init.headers);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, { ...init, headers });
  } catch {
    throw new Error(
      "No se pudo conectar con la API. Verifica que el servidor esté corriendo en el puerto 3000.",
    );
  }

  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    try {
      const cuerpo = (await respuesta.json()) as { error?: string };
      if (cuerpo.error) mensaje = cuerpo.error;
    } catch {
      // La respuesta de error no era JSON; conservamos el mensaje genérico.
    }
    throw new Error(mensaje);
  }

  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

export async function obtenerSalud(): Promise<Salud> {
  return pedir<Salud>("/api/salud");
}

export async function listarQuizzes(): Promise<ResumenQuiz[]> {
  const datos = await pedir<{ quizzes: ResumenQuiz[] }>("/api/quizzes");
  return datos.quizzes;
}

export async function obtenerQuiz(id: string): Promise<QuizPublico> {
  const datos = await pedir<{ quiz: QuizPublico }>(`/api/quizzes/${id}`);
  return datos.quiz;
}

export async function crearQuiz(entrada: EntradaQuiz): Promise<QuizPublico> {
  const datos = await pedir<{ quiz: QuizPublico }>("/api/quizzes", {
    method: "POST",
    body: JSON.stringify(entrada),
  });
  return datos.quiz;
}

export async function enviarRespuestas(
  id: string,
  respuestas: number[],
): Promise<ResultadoIntento> {
  return pedir<ResultadoIntento>(`/api/quizzes/${id}/intentos`, {
    method: "POST",
    body: JSON.stringify({ respuestas }),
  });
}
