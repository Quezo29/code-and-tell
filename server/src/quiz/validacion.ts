import { ApiError } from "../apiError";
import { CANTIDADES, type Cantidad, type EntradaQuiz } from "../tipos";

export function validarEntradaQuiz(body: unknown): EntradaQuiz {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "El cuerpo debe ser un objeto JSON.");
  }

  const { tema, apuntes, cantidad } = body as Record<string, unknown>;

  if (typeof tema !== "string" || tema.trim().length < 2 || tema.trim().length > 80) {
    throw new ApiError(400, "El tema debe tener entre 2 y 80 caracteres.");
  }

  if (typeof apuntes !== "string" || apuntes.trim().length < 40 || apuntes.trim().length > 4_000) {
    throw new ApiError(400, "Los apuntes deben tener entre 40 y 4000 caracteres.");
  }

  const numero = Number(cantidad);
  if (!CANTIDADES.includes(numero as Cantidad)) {
    throw new ApiError(400, "La cantidad debe ser 3, 5 u 8.");
  }

  return {
    tema: tema.trim(),
    apuntes: apuntes.trim(),
    cantidad: numero as Cantidad,
  };
}

export function validarRespuestas(body: unknown, total: number): number[] {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "El cuerpo debe ser un objeto JSON.");
  }

  const respuestas = (body as { respuestas?: unknown }).respuestas;
  if (!Array.isArray(respuestas) || respuestas.length !== total) {
    throw new ApiError(400, `Debes enviar exactamente ${total} respuestas.`);
  }

  const numeros = respuestas.map((respuesta) => Number(respuesta));
  if (numeros.some((numero) => !Number.isInteger(numero) || numero < 0 || numero > 3)) {
    throw new ApiError(400, "Cada respuesta debe ser un índice de opción entre 0 y 3.");
  }

  return numeros;
}
