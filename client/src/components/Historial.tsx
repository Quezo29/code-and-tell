import type { ResumenQuiz } from "../types";

interface Props {
  quizzes: ResumenQuiz[];
  onAbrir: (id: string) => void;
}

const FECHA = new Intl.DateTimeFormat("es-EC", {
  day: "2-digit",
  month: "short",
});

export function Historial({ quizzes, onAbrir }: Props) {
  return (
    <aside className="historial" id="historial" aria-label="Historial de quizzes">
      <div className="historial__cabecera">
        <h2>Historial</h2>
        <span className="chip">{quizzes.length}</span>
      </div>

      {quizzes.length === 0 ? (
        <p className="historial__vacio">
          Aquí aparecerán los quizzes que generes. Cada uno conserva su mejor puntaje.
        </p>
      ) : (
        <ul className="historial__lista">
          {quizzes.map((quiz) => (
            <li key={quiz.id}>
              <button
                className="historial__item"
                type="button"
                onClick={() => onAbrir(quiz.id)}
                title="Abrir este quiz y volver a intentarlo"
              >
                <span className="historial__tema">{quiz.tema}</span>
                <span className="historial__meta">
                  {quiz.cantidad} preguntas · {FECHA.format(new Date(quiz.creadoEn))} ·{" "}
                  {quiz.fuente === "modelo" ? "IA" : "local"}
                </span>
                <span
                  className={`historial__puntaje ${
                    quiz.mejorPuntaje === null ? "historial__puntaje--vacio" : ""
                  }`}
                >
                  {quiz.mejorPuntaje === null ? "nuevo" : `${quiz.mejorPuntaje}/100`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="historial__nota">
        Sin MongoDB, el historial vive en memoria y se reinicia con el servidor. Con
        <code> MONGODB_URI</code>, persiste en Atlas.
      </p>
    </aside>
  );
}
