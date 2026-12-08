import mongoose from "mongoose";
import { env } from "../config/env";
import type { Persistencia } from "../tipos";
import { RepositorioMemoria } from "./memoria";
import { RepositorioMongo } from "./mongo";
import type { RepositorioRepaso } from "./repositorio";

export interface RepositorioCreado {
  repo: RepositorioRepaso;
  persistencia: Persistencia;
}

/**
 * Sin MONGODB_URI la app arranca en memoria.
 * Con MONGODB_URI, falla rápido si no puede conectar: un servidor a medias
 * es peor que un error claro al iniciar.
 */
export async function crearRepositorio(): Promise<RepositorioCreado> {
  if (!env.mongodbUri) {
    return { repo: new RepositorioMemoria(), persistencia: "memoria" };
  }

  await mongoose.connect(env.mongodbUri, {
    dbName: env.mongodbDb,
    serverSelectionTimeoutMS: 8_000,
  });

  return { repo: new RepositorioMongo(), persistencia: "mongodb" };
}
