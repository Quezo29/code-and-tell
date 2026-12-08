import type { ErrorRequestHandler } from "express";
import { ApiError } from "../apiError";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId = req.id ?? "desconocido";

  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message, requestId });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "El JSON enviado no es válido.", requestId });
    return;
  }

  const nombre = err && typeof err === "object" && "name" in err ? String(err.name) : "";

  if (nombre === "ValidationError") {
    res.status(400).json({ error: "Los datos no cumplen el esquema.", requestId });
    return;
  }

  if (nombre === "CastError") {
    res.status(400).json({ error: "El id enviado no tiene un formato válido.", requestId });
    return;
  }

  console.error(`[${requestId}]`, err);
  res.status(500).json({ error: "Error interno del servidor.", requestId });
};
