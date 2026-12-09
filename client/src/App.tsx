import { useCallback, useEffect, useState } from "react";
import { Cabecera } from "./components/Cabecera";
import { FormularioApuntes } from "./components/FormularioApuntes";
import { Hero } from "./components/Hero";
import { Historial } from "./components/Historial";
import { VistaQuiz } from "./components/VistaQuiz";
import { VistaResultado } from "./components/VistaResultado";
import {
  crearQuiz,
  enviarRespuestas,
  listarQuizzes,
  obtenerQuiz,
  obtenerSalud,
} from "./api/repasoApi";
import type {
  EntradaQuiz,
  QuizPublico,
  ResultadoIntento,
  ResumenQuiz,
  Salud,
} from "./types";

type Pantalla =
  | { tipo: "inicio" }
  | { tipo: "quiz"; quiz: QuizPublico }
  | {
      tipo: "resultado";
      quiz: QuizPublico;
      resultado: ResultadoIntento;
      respuestas: number[];
    };

export default function App() {
  const [salud, setSalud] = useState<Salud | null>(null);
  const [historial, setHistorial] = useState<ResumenQuiz[]>([]);
  const [pantalla, setPantalla] = useState<Pantalla>({ tipo: "inicio" });
  const [generando, setGenerando] = useState(false);
  const [calificando, setCalificando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarHistorial = useCallback(async () => {
    try {
      setHistorial(await listarQuizzes());
    } catch {
      // El historial es secundario: si falla, no interrumpimos el flujo principal.
    }
  }, []);

  useEffect(() => {
    obtenerSalud()
      .then(setSalud)
      .catch(() => setSalud(null));
    void cargarHistorial();
  }, [cargarHistorial]);

  // Cada pantalla nueva empieza arriba: el formulario vive al final de la página
  // y, sin esto, el quiz aparecía a mitad de scroll.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pantalla]);

  async function manejarGenerar(entrada: EntradaQuiz) {
    setGenerando(true);
    setError(null);
    try {
      const quiz = await crearQuiz(entrada);
      setPantalla({ tipo: "quiz", quiz });
      void cargarHistorial();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar el quiz.");
    } finally {
      setGenerando(false);
    }
  }

  async function manejarResponder(respuestas: number[]) {
    if (pantalla.tipo !== "quiz") return;
    setCalificando(true);
    setError(null);
    try {
      const resultado = await enviarRespuestas(pantalla.quiz.id, respuestas);
      setPantalla({
        tipo: "resultado",
        quiz: pantalla.quiz,
        resultado,
        respuestas,
      });
      void cargarHistorial();
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo calificar el intento.");
    } finally {
      setCalificando(false);
    }
  }

  async function manejarAbrirQuiz(id: string) {
    setError(null);
    try {
      const quiz = await obtenerQuiz(id);
      setPantalla({ tipo: "quiz", quiz });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo abrir ese quiz.");
    }
  }

  function volverAlInicio() {
    setError(null);
    setPantalla({ tipo: "inicio" });
  }

  function reintentar() {
    if (pantalla.tipo !== "resultado") return;
    setError(null);
    setPantalla({ tipo: "quiz", quiz: pantalla.resultado.quiz });
  }

  return (
    <div className="app">
      <Cabecera
        salud={salud}
        enInicio={pantalla.tipo === "inicio"}
        onInicio={volverAlInicio}
      />

      {pantalla.tipo === "inicio" && <Hero />}

      <main className="contenido">
        <section className="principal" aria-label="Flujo de repaso">
          {error && (
            <p className="aviso aviso--error" role="alert">
              {error}
            </p>
          )}

          {pantalla.tipo === "inicio" && (
            <FormularioApuntes
              generando={generando}
              onGenerar={manejarGenerar}
              onVerHistorial={() => {
                document.getElementById("historial")?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          )}

          {pantalla.tipo === "quiz" && (
            <VistaQuiz
              quiz={pantalla.quiz}
              enviando={calificando}
              onEnviar={manejarResponder}
              onSalir={volverAlInicio}
            />
          )}

          {pantalla.tipo === "resultado" && (
            <VistaResultado
              quiz={pantalla.quiz}
              resultado={pantalla.resultado}
              respuestas={pantalla.respuestas}
              onReintentar={reintentar}
              onNuevoQuiz={volverAlInicio}
            />
          )}
        </section>

        <Historial quizzes={historial} onAbrir={manejarAbrirQuiz} />
      </main>

      <footer className="pie">
        <p>
          <strong>repaso.</strong> · Proyecto académico de Code &amp; Tell · USFQ ·
          las respuestas correctas se quedan en el servidor.
        </p>
      </footer>
    </div>
  );
}
