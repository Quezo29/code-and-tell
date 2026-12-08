import "dotenv/config";
import type { FuenteGeneracion } from "../tipos";

export type ModoIA = "auto" | "modelo" | "local";

function leerModo(valor: string | undefined): ModoIA {
  if (valor === "modelo" || valor === "local") return valor;
  return "auto";
}

function leerNumero(valor: string | undefined, porDefecto: number): number {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : porDefecto;
}

/**
 * config/env.ts solo lee y valida el entorno.
 * No conecta a MongoDB ni llama al modelo: cada archivo tiene una responsabilidad.
 */
export const env = {
  puerto: leerNumero(process.env.PORT, 3000),
  mongodbUri: process.env.MONGODB_URI?.trim() || undefined,
  mongodbDb: process.env.MONGODB_DB?.trim() || "repaso",
  aiMode: leerModo(process.env.AI_MODE),
  aiBaseUrl: (process.env.AI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, ""),
  aiApiKey: process.env.AI_API_KEY?.trim() || undefined,
  aiModel: process.env.AI_MODEL?.trim() || "gpt-4o-mini",
  aiTimeoutMs: leerNumero(process.env.AI_TIMEOUT_MS, 20_000),
  logPeticiones: process.env.LOG_PETICIONES !== "false",
};

/** Qué generador responderá de verdad: si no hay clave, no prometemos un modelo. */
export function generadorEfectivo(): FuenteGeneracion {
  return env.aiMode === "local" || !env.aiApiKey ? "local" : "modelo";
}
