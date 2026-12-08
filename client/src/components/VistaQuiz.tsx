import { useMemo, useState } from "react";
import type { QuizPublico } from "../types";

const LETRAS = ["A", "B", "C", "D"];

interface Props {
  quiz: QuizPublico;
  enviando: boolean;
  onEnviar: (respuestas: number[]) => void;
  onSalir: () => void;
}

export function VistaQuiz({ quiz, enviando, onEnviar, onSalir }: Props) {
  const [seleccion, setSeleccion] = useState<Array<number | null>>(
    () => quiz.preguntas.map(() => null),
  );

  const respondidas = useMemo(
    () => seleccion.filter((valor) => valor !== null).length,
    [seleccion],
  );

  const completo = respondidas === quiz.preguntas.length;

  function elegir(pregunta: number, opcion: number) {
    setSeleccion((actual) =>
      actual.map((valor, indice) => (indice === pregunta ? opcion : valor)),
    );
  }

  function enviar() {
    if (!completo || enviando) return;
    onEnviar(seleccion.map((valor) => valor ?? 0));
  }

  return (
    <article className="panel">
      <p className="sobrelinea">paso 2 · responde sin mirar los apuntes</p>
      <div className="quiz__cabecera">
        <div>
          <h1 className="titulo titulo--mediano">{quiz.tema}</h1>
          <p className="entradilla entradilla--compacta">
            {quiz.preguntas.length} preguntas ·{" "}
            {quiz.fuente === "modelo" ? "escritas por un modelo" : "generadas localmente"} ·
            calificación en el servidor
          </p>
        </div>
        <button className="enlace" type="button" onClick={onSalir}>
          Salir
        </button>
      </div>

      <ol className="preguntas">
        {quiz.preguntas.map((pregunta, indicePregunta) => (
          <li className="pregunta" key={pregunta.id}>
            <div className="pregunta__titulo">
              <span className="pregunta__numero" aria-hidden="true">
                {String(indicePregunta + 1).padStart(2, "0")}
              </span>
              <h2 id={`pregunta-${pregunta.id}`}>{pregunta.enunciado}</h2>
            </div>

            <div
              className="opciones"
              role="radiogroup"
              aria-labelledby={`pregunta-${pregunta.id}`}
            >
              {pregunta.opciones.map((opcion, indiceOpcion) => {
                const activa = seleccion[indicePregunta] === indiceOpcion;
                return (
                  <button
                    key={`${pregunta.id}-${indiceOpcion}`}
                    type="button"
                    role="radio"
                    aria-checked={activa}
                    className={`opcion ${activa ? "opcion--activa" : ""}`}
                    onClick={() => elegir(indicePregunta, indiceOpcion)}
                  >
                    <span className="opcion__letra" aria-hidden="true">
                      {LETRAS[indiceOpcion]}
                    </span>
                    <span>{opcion}</span>
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <div className="barra-envio">
        <p className="barra-envio__progreso" aria-live="polite">
          <strong>{respondidas}</strong> de {quiz.preguntas.length} respondidas
        </p>
        <button
          className="boton boton--primario"
          type="button"
          onClick={enviar}
          disabled={!completo || enviando}
        >
          {enviando ? "Calificando…" : "Calificar respuestas"}
        </button>
      </div>

      {!completo && (
        <p className="letra-pequena">
          Responde todas las preguntas para enviar. Tus elecciones no dicen si están bien
          hasta que el servidor califica.
        </p>
      )}
    </article>
  );
}
