import { Schema, Types, model, models, type HydratedDocument, type Model } from "mongoose";
import type {
  FuenteGeneracion,
  Intento,
  IntentoParaGuardar,
  QuizInterno,
  QuizParaGuardar,
  ResumenQuiz,
} from "../tipos";
import type { RepositorioRepaso } from "./repositorio";

interface PreguntaDoc {
  id: string;
  enunciado: string;
  opciones: string[];
  indiceCorrecto: number;
  explicacion: string;
}

interface QuizDoc {
  tema: string;
  apuntes: string;
  preguntas: PreguntaDoc[];
  fuente: FuenteGeneracion;
  creadoEn: Date;
  mejorPuntaje: number | null;
}

interface IntentoDoc {
  quizId: Types.ObjectId;
  respuestas: number[];
  correctas: number;
  total: number;
  puntaje: number;
  creadoEn: Date;
}

const PreguntaSchema = new Schema<PreguntaDoc>(
  {
    id: { type: String, required: true },
    enunciado: { type: String, required: true },
    opciones: { type: [String], required: true },
    indiceCorrecto: { type: Number, required: true, min: 0, max: 3 },
    explicacion: { type: String, required: true },
  },
  { _id: false, versionKey: false },
);

const QuizSchema = new Schema<QuizDoc>(
  {
    tema: { type: String, required: true, trim: true },
    apuntes: { type: String, required: true },
    preguntas: { type: [PreguntaSchema], required: true },
    fuente: { type: String, enum: ["modelo", "local"], required: true },
    creadoEn: { type: Date, required: true, default: Date.now },
    mejorPuntaje: { type: Number, default: null, min: 0, max: 100 },
  },
  { versionKey: false },
);

const IntentoSchema = new Schema<IntentoDoc>(
  {
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
    respuestas: { type: [Number], required: true },
    correctas: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    puntaje: { type: Number, required: true, min: 0, max: 100 },
    creadoEn: { type: Date, required: true, default: Date.now },
  },
  { versionKey: false },
);

const QuizModel = (models.Quiz as Model<QuizDoc> | undefined) ?? model<QuizDoc>("Quiz", QuizSchema);
const IntentoModel =
  (models.Intento as Model<IntentoDoc> | undefined) ?? model<IntentoDoc>("Intento", IntentoSchema);

function aQuiz(doc: HydratedDocument<QuizDoc>): QuizInterno {
  return {
    id: doc._id.toString(),
    tema: doc.tema,
    apuntes: doc.apuntes,
    preguntas: doc.preguntas.map((pregunta) => ({
      id: pregunta.id,
      enunciado: pregunta.enunciado,
      opciones: [...pregunta.opciones],
      indiceCorrecto: pregunta.indiceCorrecto,
      explicacion: pregunta.explicacion,
    })),
    fuente: doc.fuente,
    creadoEn: doc.creadoEn.toISOString(),
    mejorPuntaje: doc.mejorPuntaje ?? null,
  };
}

function aIntento(doc: HydratedDocument<IntentoDoc>): Intento {
  return {
    id: doc._id.toString(),
    quizId: doc.quizId.toString(),
    respuestas: [...doc.respuestas],
    correctas: doc.correctas,
    total: doc.total,
    puntaje: doc.puntaje,
    creadoEn: doc.creadoEn.toISOString(),
  };
}

export class RepositorioMongo implements RepositorioRepaso {
  async crearQuiz(datos: QuizParaGuardar): Promise<QuizInterno> {
    const doc = await QuizModel.create({ ...datos, creadoEn: new Date(), mejorPuntaje: null });
    return aQuiz(doc);
  }

  async obtenerQuiz(id: string): Promise<QuizInterno | null> {
    try {
      const doc = await QuizModel.findById(id);
      return doc ? aQuiz(doc) : null;
    } catch (error) {
      // Un id con formato inválido se comporta igual que un id inexistente:
      // el adaptador de memoria también responde 404, no 400.
      if (error && typeof error === "object" && "name" in error && error.name === "CastError") {
        return null;
      }
      throw error;
    }
  }

  async listarQuizzes(): Promise<ResumenQuiz[]> {
    const docs = await QuizModel.find({}).sort({ creadoEn: -1 });
    return docs.map((doc) => ({
      id: doc._id.toString(),
      tema: doc.tema,
      cantidad: doc.preguntas.length,
      fuente: doc.fuente,
      creadoEn: doc.creadoEn.toISOString(),
      mejorPuntaje: doc.mejorPuntaje ?? null,
    }));
  }

  async crearIntento(datos: IntentoParaGuardar): Promise<Intento> {
    const doc = await IntentoModel.create({ ...datos, creadoEn: new Date() });
    return aIntento(doc);
  }

  async actualizarMejorPuntaje(quizId: string, puntaje: number): Promise<void> {
    const quiz = await QuizModel.findById(quizId);
    if (quiz && (quiz.mejorPuntaje === null || puntaje > quiz.mejorPuntaje)) {
      quiz.mejorPuntaje = puntaje;
      await quiz.save();
    }
  }
}
