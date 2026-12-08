import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import express, { type Express } from "express";
import { env } from "./config/env";
import { crearGenerador, type GeneradorPreguntas } from "./generador/generador";
import { errorHandler } from "./middlewares/errorHandler";
import { logger } from "./middlewares/logger";
import { requestId } from "./middlewares/requestId";
import { ControladorRepaso } from "./quiz/controlador";
import { crearRutasRepaso } from "./quiz/rutas";
import { ServicioRepaso } from "./quiz/servicio";
import type { RepositorioRepaso } from "./repositorio/repositorio";
import type { Persistencia } from "./tipos";

export interface OpcionesApp {
  repo: RepositorioRepaso;
  generador?: GeneradorPreguntas;
  logger?: boolean;
  persistencia?: Persistencia;
}

export function crearApp({
  repo,
  generador = crearGenerador(),
  logger: usarLogger = env.logPeticiones,
  persistencia = "memoria",
}: OpcionesApp): Express {
  const app = express();
  app.disable("x-powered-by");

  app.use(cors());
  app.use(express.json({ limit: "64kb" }));
  app.use(requestId);
  if (usarLogger) app.use(logger);

  const controlador = new ControladorRepaso(new ServicioRepaso(repo, generador));

  app.get("/api/salud", (_req, res) => {
    res.json({
      estado: "ok",
      servicio: "repaso",
      persistencia,
      generador: generador.fuenteEfectiva(),
      hora: new Date().toISOString(),
    });
  });

  app.use("/api/quizzes", crearRutasRepaso(controlador));

  // Modo demo de un solo comando: si existe el build de React, lo sirve Express.
  const distCliente = path.resolve(__dirname, "../../client/dist");
  if (fs.existsSync(path.join(distCliente, "index.html"))) {
    app.use(express.static(distCliente));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      res.sendFile(path.join(distCliente, "index.html"));
    });
  }

  app.use((req, res) => {
    res.status(404).json({
      error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
      requestId: req.id,
    });
  });

  app.use(errorHandler);

  return app;
}
