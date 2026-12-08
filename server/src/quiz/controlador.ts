import type { NextFunction, Request, Response } from "express";
import type { ServicioRepaso } from "./servicio";

export class ControladorRepaso {
  constructor(private readonly servicio: ServicioRepaso) {}

  crear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const quiz = await this.servicio.crearQuiz(req.body);
      res.status(201).json({ quiz });
    } catch (error) {
      next(error);
    }
  };

  listar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.json({ quizzes: await this.servicio.listarQuizzes() });
    } catch (error) {
      next(error);
    }
  };

  obtener = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.json({ quiz: await this.servicio.obtenerQuiz(req.params.id) });
    } catch (error) {
      next(error);
    }
  };

  responder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(201).json(await this.servicio.responder(req.params.id, req.body));
    } catch (error) {
      next(error);
    }
  };
}
