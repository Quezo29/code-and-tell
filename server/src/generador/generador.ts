import { randomUUID } from "node:crypto";
import { env, type ModoIA } from "../config/env";
import { ApiError } from "../apiError";
import type { EntradaQuiz, FuenteGeneracion, PreguntaInterna } from "../tipos";

export interface GeneradorPreguntas {
  generar(entrada: EntradaQuiz): Promise<{ preguntas: PreguntaInterna[]; fuente: FuenteGeneracion }>;
  fuenteEfectiva(): FuenteGeneracion;
}

export interface OpcionesGenerador {
  modo?: ModoIA;
  apiKey?: string | null;
  fetchImpl?: typeof fetch;
}

const PROMPT_SISTEMA = `Eres un profesor que convierte apuntes en quizzes de estudio.
Devuelve únicamente un objeto JSON válido, sin markdown ni texto adicional, con esta forma:
{"preguntas":[{"enunciado":"...","opciones":["...","...","...","..."],"indiceCorrecto":0,"explicacion":"..."}]}

Reglas:
- Cada pregunta se basa SOLO en los apuntes recibidos.
- Exactamente 4 opciones por pregunta, una sola correcta.
- indiceCorrecto es un entero de 0 a 3.
- No uses "todas las anteriores", "ninguna de las anteriores" ni opciones repetidas.
- Escribe en español, con preguntas claras y una explicación breve que cite la idea de los apuntes.
- No inventes datos que no estén en los apuntes.`;

const PALABRA = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ-]{4,}/g;

const PALABRAS_VACIAS = new Set([
  "aunque", "ademas", "además", "algunos", "algunas", "aplicacion", "aplicación",
  "aprendizaje", "apuntes", "basicamente", "básicamente", "cadena", "cambia",
  "camino", "caracteristicas", "características", "ciertos", "ciertas", "como",
  "cómo", "concepto", "conceptos", "conjunto", "cuando", "cuándo", "cuenta",
  "debe", "deben", "decir", "definicion", "definición", "depende", "desde",
  "despues", "después", "donde", "dónde", "ejemplo", "ejemplos", "encima",
  "entonces", "entre", "estaba", "estado", "están", "estan", "este", "esto",
  "estos", "estas", "frente", "funcion", "función", "general", "gracias",
  "hacia", "hacen", "hacer", "hasta", "ideas", "igual", "incluso", "luego",
  "manera", "mientras", "mismo", "misma", "muchas", "muchos", "nadie", "nunca",
  "otras", "otros", "para", "pero", "porque", "primero", "puede", "pueden",
  "pues", "queda", "quiere", "realiza", "relacion", "relación", "segun",
  "según", "sencillo", "siempre", "sobre", "solo", "sólo", "tambien", "también",
  "tanto", "tener", "tiene", "tienen", "todo", "todos", "todas", "través",
  "través", "usando", "utiliza", "utilizan", "varias", "varios", "veces",
  "dentro", "fuera", "parte", "puede", "suele", "suelen", "hace", "hacen",
]);

const RELLENO = ["proceso", "elemento", "variable", "contexto", "resultado"];

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hash(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function crearAzar(semilla: number): () => number {
  let estado = semilla | 0;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mezclar<T>(items: T[], semilla: number): T[] {
  const copia = [...items];
  const azar = crearAzar(semilla);
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function extraerOraciones(apuntes: string): string[] {
  return apuntes
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((oracion) => oracion.trim())
    .filter((oracion) => oracion.length >= 40 && oracion.length <= 280);
}

function extraerPalabras(oracion: string): string[] {
  return (oracion.match(PALABRA) ?? []).filter(
    (palabra) => !PALABRAS_VACIAS.has(palabra.toLowerCase()),
  );
}

function contarOcurrencias(texto: string, palabra: string): number {
  const escapada = palabra.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (texto.match(new RegExp(escapada, "gi")) ?? []).length;
}

function normalizarOpcion(opcion: string): string {
  return opcion.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Generador determinista de respaldo: convierte una idea en un ejercicio de completar. */
export function generarLocal(entrada: EntradaQuiz): PreguntaInterna[] {
  const oraciones = extraerOraciones(entrada.apuntes);
  const todasLasPalabras = oraciones.flatMap(extraerPalabras);
  const pool = [...new Map(todasLasPalabras.map((p) => [p.toLowerCase(), p])).values()];
  const usadas = new Set<string>();
  const preguntas: PreguntaInterna[] = [];

  for (const oracion of oraciones) {
    if (preguntas.length >= entrada.cantidad) break;

    const candidata = extraerPalabras(oracion)
      .filter(
        (palabra) =>
          !usadas.has(palabra.toLowerCase()) && contarOcurrencias(oracion, palabra) === 1,
      )
      .sort((a, b) => b.length - a.length)[0];

    if (!candidata) continue;
    usadas.add(candidata.toLowerCase());

    const distractores = mezclar(
      pool.filter(
        (palabra) =>
          !usadas.has(palabra.toLowerCase()) &&
          normalizarOpcion(palabra) !== normalizarOpcion(candidata),
      ),
      hash(oracion),
    ).slice(0, 3);

    while (distractores.length < 3) {
      const relleno = RELLENO.find(
        (palabra) =>
          normalizarOpcion(palabra) !== normalizarOpcion(candidata) &&
          !distractores.some((d) => normalizarOpcion(d) === normalizarOpcion(palabra)),
      );
      if (!relleno) break;
      distractores.push(relleno);
    }

    if (distractores.length < 3) continue;

    const opciones = mezclar([candidata, ...distractores], hash(candidata + oracion));
    preguntas.push({
      id: randomUUID(),
      enunciado: `Completa la idea: “${oracion.replace(candidata, "_____")}”`,
      opciones,
      indiceCorrecto: opciones.findIndex((opcion) => opcion === candidata),
      explicacion: `La respuesta está en tus apuntes: “${oracion}”`,
    });
  }

  if (preguntas.length < 3) {
    throw new ApiError(
      422,
      "Los apuntes no tienen suficientes ideas para armar 3 preguntas. Agrega un poco más de texto.",
    );
  }

  return preguntas;
}

interface RespuestaChat {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
}

function extraerJSON(contenido: string): string {
  const limpio = contenido.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const inicio = limpio.indexOf("{");
  const fin = limpio.lastIndexOf("}");
  if (inicio === -1 || fin === -1 || fin <= inicio) {
    throw new Error("La respuesta no contiene un objeto JSON");
  }
  return limpio.slice(inicio, fin + 1);
}

function normalizarPreguntas(valor: unknown, cantidad: number): PreguntaInterna[] {
  if (!valor || typeof valor !== "object") throw new Error("El JSON no es un objeto");
  const bruto = (valor as { preguntas?: unknown }).preguntas;
  if (!Array.isArray(bruto)) throw new Error("Falta el arreglo de preguntas");

  const preguntas: PreguntaInterna[] = [];

  for (const item of bruto) {
    if (!item || typeof item !== "object") continue;
    const p = item as Record<string, unknown>;
    const enunciado = typeof p.enunciado === "string" ? p.enunciado.trim() : "";
    const opciones = Array.isArray(p.opciones)
      ? p.opciones
          .filter((opcion): opcion is string => typeof opcion === "string")
          .map((opcion) => opcion.trim())
          .filter(Boolean)
      : [];
    const indice = Number(p.indiceCorrecto);
    const explicacion = typeof p.explicacion === "string" ? p.explicacion.trim() : "";

    if (enunciado.length < 8 || enunciado.length > 400) continue;
    if (opciones.length !== 4) continue;
    if (new Set(opciones.map(normalizarOpcion)).size !== 4) continue;
    if (!Number.isInteger(indice) || indice < 0 || indice > 3) continue;
    if (explicacion.length < 10 || explicacion.length > 600) continue;

    preguntas.push({
      id: randomUUID(),
      enunciado,
      opciones,
      indiceCorrecto: indice,
      explicacion,
    });

    if (preguntas.length >= cantidad) break;
  }

  if (preguntas.length < 3) {
    throw new Error("El modelo no devolvió suficientes preguntas válidas");
  }

  return preguntas;
}

async function generarConModelo(
  entrada: EntradaQuiz,
  opciones: { apiKey: string | null | undefined; fetchImpl: typeof fetch },
): Promise<PreguntaInterna[]> {
  if (!opciones.apiKey) throw new Error("Falta AI_API_KEY");

  const respuesta = await opciones.fetchImpl(`${env.aiBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${opciones.apiKey}`,
    },
    body: JSON.stringify({
      model: env.aiModel,
      temperature: 0.4,
      messages: [
        { role: "system", content: PROMPT_SISTEMA },
        {
          role: "user",
          content: `Tema: ${entrada.tema}\nCantidad de preguntas: ${entrada.cantidad}\n\nApuntes:\n${entrada.apuntes}`,
        },
      ],
    }),
    signal: AbortSignal.timeout(env.aiTimeoutMs),
  });

  if (!respuesta.ok) {
    const detalle = (await respuesta.text()).slice(0, 200);
    throw new Error(`HTTP ${respuesta.status}: ${detalle}`);
  }

  const datos = (await respuesta.json()) as RespuestaChat;
  const contenido = datos.choices?.[0]?.message?.content;
  if (!contenido) throw new Error(datos.error?.message ?? "Respuesta sin contenido");

  return normalizarPreguntas(JSON.parse(extraerJSON(contenido)), entrada.cantidad);
}

/**
 * El generador es la única pieza que sabe si hay un modelo detrás.
 * Si el modelo falla, el generador local mantiene la demo en pie.
 */
export function crearGenerador(opciones: OpcionesGenerador = {}): GeneradorPreguntas {
  const modo = opciones.modo ?? env.aiMode;
  const apiKey = opciones.apiKey === undefined ? env.aiApiKey : opciones.apiKey;
  const fetchImpl = opciones.fetchImpl ?? fetch;
  const efectivo: FuenteGeneracion = modo === "local" || !apiKey ? "local" : "modelo";

  return {
    fuenteEfectiva: () => efectivo,
    async generar(entrada) {
      if (efectivo === "local") {
        return { preguntas: generarLocal(entrada), fuente: "local" };
      }

      try {
        const preguntas = await generarConModelo(entrada, { apiKey, fetchImpl });
        return { preguntas, fuente: "modelo" };
      } catch (error) {
        console.warn(
          `[repaso] modelo no disponible (${mensajeDe(error).slice(0, 180)}). Uso el generador local.`,
        );
        return { preguntas: generarLocal(entrada), fuente: "local" };
      }
    },
  };
}
