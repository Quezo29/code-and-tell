import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { crearApp } from "../app";
import { crearGenerador } from "../generador/generador";
import { RepositorioMemoria } from "../repositorio/memoria";
import type { QuizPublico } from "../tipos";

const APUNTES = `JavaScript es un lenguaje de un solo hilo. El Event Loop coordina la pila de llamadas, la cola de microtareas y la cola de macrotareas. Las promesas se resuelven en la cola de microtareas, que tiene prioridad sobre setTimeout. Node.js usa libuv para delegar operaciones de entrada y salida. Una operación bloqueante detiene todo el hilo principal y afecta a las demás peticiones. Por eso el código asíncrono debe evitar cálculos pesados dentro de una función async.`;

function crearAppPrueba() {
  const repo = new RepositorioMemoria();
  const app = crearApp({
    repo,
    generador: crearGenerador({ modo: "local" }),
    logger: false,
    persistencia: "memoria",
  });
  return { app, repo };
}

async function crearQuiz(app: ReturnType<typeof crearApp>, cantidad = 5): Promise<QuizPublico> {
  const respuesta = await request(app)
    .post("/api/quizzes")
    .send({ tema: "El Event Loop", apuntes: APUNTES, cantidad })
    .expect(201);
  return respuesta.body.quiz as QuizPublico;
}

describe("CA-01 · generar un quiz", () => {
  it("responde 201, crea las preguntas y no filtra las respuestas", async () => {
    const { app } = crearAppPrueba();
    const quiz = await crearQuiz(app, 5);

    expect(quiz.tema).toBe("El Event Loop");
    expect(quiz.preguntas).toHaveLength(5);
    expect(quiz.fuente).toBe("local");
    expect(quiz.mejorPuntaje).toBeNull();
    expect(quiz.preguntas[0].opciones).toHaveLength(4);

    const serializado = JSON.stringify(quiz);
    expect(serializado).not.toContain("indiceCorrecto");
    expect(serializado).not.toContain("explicacion");
  });

  it("registra cada petición con un requestId", async () => {
    const { app } = crearAppPrueba();
    const respuesta = await request(app).get("/api/salud").expect(200);

    expect(respuesta.body).toMatchObject({
      estado: "ok",
      persistencia: "memoria",
      generador: "local",
    });
    expect(respuesta.headers["x-request-id"]).toBeTruthy();
  });
});

describe("CA-02 · validar la entrada", () => {
  it("rechaza apuntes demasiado cortos con 400", async () => {
    const { app } = crearAppPrueba();
    const respuesta = await request(app)
      .post("/api/quizzes")
      .send({ tema: "Corto", apuntes: "Muy pocas ideas.", cantidad: 3 })
      .expect(400);

    expect(respuesta.body.error).toContain("40");
    expect(respuesta.body.requestId).toBeTruthy();
  });

  it("rechaza una cantidad no permitida", async () => {
    const { app } = crearAppPrueba();
    await request(app)
      .post("/api/quizzes")
      .send({ tema: "Event Loop", apuntes: APUNTES, cantidad: 7 })
      .expect(400);
  });

  it("rechaza un JSON mal formado", async () => {
    const { app } = crearAppPrueba();
    await request(app)
      .post("/api/quizzes")
      .set("Content-Type", "application/json")
      .send('{"tema":')
      .expect(400);
  });

  it("responde 422 cuando los apuntes no alcanzan para 3 preguntas", async () => {
    const { app } = crearAppPrueba();
    await request(app)
      .post("/api/quizzes")
      .send({
        tema: "Una idea",
        apuntes:
          "Esta es una sola idea suelta que no tiene suficientes oraciones para construir un quiz completo.",
        cantidad: 3,
      })
      .expect(422);
  });
});

describe("CA-03 · calificar en el servidor", () => {
  it("da 100 y guarda el mejor puntaje cuando todas las respuestas son correctas", async () => {
    const { app, repo } = crearAppPrueba();
    const quiz = await crearQuiz(app, 5);
    const interno = await repo.obtenerQuiz(quiz.id);
    expect(interno).not.toBeNull();

    const respuestas = interno!.preguntas.map((pregunta) => pregunta.indiceCorrecto);
    const respuesta = await request(app)
      .post(`/api/quizzes/${quiz.id}/intentos`)
      .send({ respuestas })
      .expect(201);

    expect(respuesta.body.intento.puntaje).toBe(100);
    expect(respuesta.body.intento.correctas).toBe(5);
    expect(respuesta.body.retroalimentacion).toHaveLength(5);
    expect(
      respuesta.body.retroalimentacion.every((item: { correcta: boolean }) => item.correcta),
    ).toBe(true);
    expect(respuesta.body.quiz.mejorPuntaje).toBe(100);

    const lista = await request(app).get("/api/quizzes").expect(200);
    expect(lista.body.quizzes[0].mejorPuntaje).toBe(100);
  });

  it("no baja el mejor puntaje si un intento posterior es peor", async () => {
    const { app, repo } = crearAppPrueba();
    const quiz = await crearQuiz(app, 3);
    const interno = await repo.obtenerQuiz(quiz.id);

    await request(app)
      .post(`/api/quizzes/${quiz.id}/intentos`)
      .send({ respuestas: interno!.preguntas.map((pregunta) => pregunta.indiceCorrecto) })
      .expect(201);

    const malas = interno!.preguntas.map((pregunta) => (pregunta.indiceCorrecto + 1) % 4);
    const segundo = await request(app)
      .post(`/api/quizzes/${quiz.id}/intentos`)
      .send({ respuestas: malas })
      .expect(201);

    expect(segundo.body.intento.puntaje).toBe(0);
    expect(segundo.body.quiz.mejorPuntaje).toBe(100);
  });

  it("rechaza respuestas incompletas o fuera de rango", async () => {
    const { app } = crearAppPrueba();
    const quiz = await crearQuiz(app, 3);

    await request(app)
      .post(`/api/quizzes/${quiz.id}/intentos`)
      .send({ respuestas: [0, 1] })
      .expect(400);

    await request(app)
      .post(`/api/quizzes/${quiz.id}/intentos`)
      .send({ respuestas: [0, 1, 9] })
      .expect(400);
  });
});

describe("CA-04 · recursos inexistentes", () => {
  it("responde 404 al consultar o responder un quiz que no existe", async () => {
    const { app } = crearAppPrueba();
    await request(app).get("/api/quizzes/no-existe").expect(404);
    await request(app)
      .post("/api/quizzes/no-existe/intentos")
      .send({ respuestas: [0, 1, 2] })
      .expect(404);
  });
});

describe("CA-05 · generador con modelo y respaldo local", () => {
  it("usa el modelo cuando la respuesta cumple el contrato", async () => {
    const contenido = JSON.stringify({
      preguntas: Array.from({ length: 3 }, (_, indice) => ({
        enunciado: `Pregunta ${indice} sobre el Event Loop`,
        opciones: ["Pila", "Cola", "Hilo", "Promesa"],
        indiceCorrecto: indice % 4,
        explicacion: "La respuesta se apoya en los apuntes del tema.",
      })),
    });

    const generador = crearGenerador({
      modo: "modelo",
      apiKey: "clave-de-prueba",
      fetchImpl: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: contenido } }] }), {
          status: 200,
        }),
    });

    const salida = await generador.generar({
      tema: "Event Loop",
      apuntes: APUNTES,
      cantidad: 3,
    });

    expect(salida.fuente).toBe("modelo");
    expect(salida.preguntas).toHaveLength(3);
    expect(salida.preguntas[0].opciones).toHaveLength(4);
  });

  it("cae al generador local si el modelo falla", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const generador = crearGenerador({
      modo: "modelo",
      apiKey: "clave-de-prueba",
      fetchImpl: async () => new Response("sin servicio", { status: 502 }),
    });

    const salida = await generador.generar({
      tema: "Event Loop",
      apuntes: APUNTES,
      cantidad: 5,
    });

    expect(salida.fuente).toBe("local");
    expect(salida.preguntas.length).toBeGreaterThanOrEqual(3);
    aviso.mockRestore();
  });

  it("cae al generador local si el modelo devuelve JSON inválido", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const generador = crearGenerador({
      modo: "modelo",
      apiKey: "clave-de-prueba",
      fetchImpl: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "no es json" } }] }), {
          status: 200,
        }),
    });

    const salida = await generador.generar({
      tema: "Event Loop",
      apuntes: APUNTES,
      cantidad: 3,
    });

    expect(salida.fuente).toBe("local");
    aviso.mockRestore();
  });
});
