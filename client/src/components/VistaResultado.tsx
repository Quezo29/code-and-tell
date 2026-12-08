import type { CSSProperties } from "react";
import type { QuizPublico, ResultadoIntento } from "../types";

const LETRAS = ["A", "B", "C", "D"];

interface Props {
  quiz: QuizPublico;
  resultado: ResultadoIntento;
  respuestas: number[];
  onReintentar: () => void;
  onNuevoQuiz: () => void;
}

function mensaje(puntaje: number): { titulo: string; detalle: string } {
  if (puntaje === 100) {
    return {
      titulo: "Sin errores.",
      detalle: "Dominas estas ideas. Sube el nivel: pide más preguntas o prueba otro tema.",
    };
  }
  if (puntaje >= 80) {
    return {
      titulo: "Buen repaso.",
      detalle: "La base está clara. Revisa las explicaciones y vuelve a intentarlo.",
    };
  }
  if (puntaje >= 50) {
    return {
      titulo: "Vas por buen camino.",
      detalle: "La mitad de las ideas ya están. Lee cada explicación y repite el intento.",
    };
  }
  return {
    titulo: "Toca repasar.",
    detalle: "Vuelve a los apuntes con calma y prueba otra vez. Ahora sabes qué preguntar.",
  };
}

export function VistaResultado({
  quiz,
  resultado,
  respuestas,
  onReintentar,
  onNuevoQuiz,
}: Props) {
  const { intento, retroalimentacion } = resultado;
  const texto = mensaje(intento.puntaje);

  return (
    <article className="panel">
      <p className="sobrelinea">paso 3 · resultado</p>

      <div className={`marcador ${intento.puntaje >= 80 ? "marcador--bien" : ""}`}>
        <div
          className="marcador__anillo"
          style={{ "--avance": `${intento.puntaje * 3.6}deg` } as CSSProperties}
          role="img"
          aria-label={`${intento.puntaje} de 100 puntos`}
        >
          <span className="marcador__puntaje">{intento.puntaje}</span>
          <span className="marcador__escala">/ 100</span>
        </div>
        <div className="marcador__texto">
          <h1 className="titulo titulo--mediano">{texto.titulo}</h1>
          <p className="entradilla entradilla--compacta">
            {intento.correctas} de {intento.total} correctas en «{quiz.tema}».{" "}
            {texto.detalle}
          </p>
          {resultado.quiz.mejorPuntaje !== null && (
            <p className="chip chip--puntaje">
              mejor puntaje de este quiz: {resultado.quiz.mejorPuntaje}/100
            </p>
          )}
        </div>
      </div>

      <ol className="preguntas preguntas--resultado">
        {quiz.preguntas.map((pregunta, indice) => {
          const feedback = retroalimentacion[indice];
          const elegida = respuestas[indice];
          const correcta = feedback?.indiceCorrecto ?? -1;
          return (
            <li
              className={`revision ${feedback?.correcta ? "revision--bien" : "revision--mal"}`}
              key={pregunta.id}
            >
              <div className="revision__cabecera">
                <span className="revision__icono" aria-hidden="true">
                  {feedback?.correcta ? "✓" : "✕"}
                </span>
                <h2>{pregunta.enunciado}</h2>
              </div>

              <div className="revision__respuestas">
                {!feedback?.correcta && (
                  <p className="revision__linea revision__linea--mal">
                    <span>Tu respuesta</span>
                    {typeof elegida === "number" && pregunta.opciones[elegida]
                      ? `${LETRAS[elegida]}. ${pregunta.opciones[elegida]}`
                      : "sin respuesta"}
                  </p>
                )}
                <p className="revision__linea revision__linea--bien">
                  <span>{feedback?.correcta ? "Tu respuesta" : "Respuesta correcta"}</span>
                  {pregunta.opciones[correcta]
                    ? `${LETRAS[correcta]}. ${pregunta.opciones[correcta]}`
                    : "—"}
                </p>
              </div>

              <p className="revision__explicacion">{feedback?.explicacion}</p>
            </li>
          );
        })}
      </ol>

      <div className="formulario__pie">
        <button className="boton boton--primario" type="button" onClick={onReintentar}>
          Intentar de nuevo
        </button>
        <button className="boton boton--secundario" type="button" onClick={onNuevoQuiz}>
          Nuevo quiz
        </button>
      </div>
    </article>
  );
}
