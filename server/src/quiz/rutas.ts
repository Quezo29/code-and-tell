import { Router } from "express";
import type { ControladorRepaso } from "./controlador";

export function crearRutasRepaso(controlador: ControladorRepaso): Router {
  const router = Router();

  router.post("/", controlador.crear);
  router.get("/", controlador.listar);
  router.get("/:id", controlador.obtener);
  router.post("/:id/intentos", controlador.responder);

  return router;
}
