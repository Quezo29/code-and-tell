import { useState, type FormEvent } from "react";
import { CANTIDADES, type Cantidad, type EntradaQuiz } from "../types";

const APUNTES_EJEMPLO = `JavaScript es un lenguaje de un solo hilo. El Event Loop coordina la pila de llamadas, la cola de microtareas y la cola de macrotareas. Las promesas se resuelven en la cola de microtareas, que tiene prioridad sobre setTimeout. Node.js usa libuv para delegar operaciones de entrada y salida. Una operación bloqueante detiene todo el hilo principal y afecta a las demás peticiones. Por eso el código asíncrono debe evitar cálculos pesados dentro de una función async.`;

const TEMA_EJEMPLO = "El Event Loop";

interface Props {
  generando: boolean;
  onGenerar: (entrada: EntradaQuiz) => void;
  onVerHistorial: () => void;
}

export function FormularioApuntes({ generando, onGenerar, onVerHistorial }: Props) {
  const [tema, setTema] = useState("");
  const [apuntes, setApuntes] = useState("");
  const [cantidad, setCantidad] = useState<Cantidad>(5);

  const temaValido = tema.trim().length >= 2 && tema.trim().length <= 80;
  const apuntesValidos = apuntes.trim().length >= 40 && apuntes.trim().length <= 4000;
  const listo = temaValido && apuntesValidos && !generando;

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!listo) return;
    onGenerar({ tema: tema.trim(), apuntes: apuntes.trim(), cantidad });
  }

  function usarEjemplo() {
    setTema(TEMA_EJEMPLO);
    setApuntes(APUNTES_EJEMPLO);
    setCantidad(5);
  }

  return (
    <article className="panel">
      <p className="sobrelinea">paso 1 · tus apuntes</p>
      <h1 className="titulo">
        Convierte tus apuntes
        <br />
        en un quiz<span className="punto">.</span>
      </h1>
      <p className="entradilla">
        Pega un texto de clase, elige cuántas preguntas quieres y responde. El servidor
        califica: las respuestas correctas nunca llegan al navegador antes de tiempo.
      </p>

      <form className="formulario" onSubmit={enviar}>
        <div className="campo">
          <div className="campo__fila">
            <label htmlFor="tema">Tema del repaso</label>
            <span className="contador">{tema.trim().length}/80</span>
          </div>
          <input
            id="tema"
            type="text"
            value={tema}
            maxLength={80}
            placeholder="Ej. El Event Loop"
            autoComplete="off"
            onChange={(evento) => setTema(evento.target.value)}
          />
        </div>

        <div className="campo">
          <div className="campo__fila">
            <label htmlFor="apuntes">Tus apuntes</label>
            <span className="contador">{apuntes.trim().length}/4000</span>
          </div>
          <textarea
            id="apuntes"
            value={apuntes}
            maxLength={4000}
            rows={9}
            placeholder="Pega aquí entre 40 y 4000 caracteres de apuntes. Mientras más claras las ideas, mejores preguntas."
            onChange={(evento) => setApuntes(evento.target.value)}
          />
          <div className="campo__acciones">
            <button className="enlace" type="button" onClick={usarEjemplo}>
              Usar apuntes de ejemplo
            </button>
            {apuntes.length > 0 && apuntes.trim().length < 40 && (
              <span className="nota nota--alerta">
                Faltan {40 - apuntes.trim().length} caracteres para poder generar.
              </span>
            )}
          </div>
        </div>

        <fieldset className="campo campo--cantidad">
          <legend>Cantidad de preguntas</legend>
          <div className="segmentado">
            {CANTIDADES.map((opcion) => (
              <button
                key={opcion}
                type="button"
                className={`segmento ${cantidad === opcion ? "segmento--activo" : ""}`}
                aria-pressed={cantidad === opcion}
                onClick={() => setCantidad(opcion)}
              >
                {opcion}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="formulario__pie">
          <button className="boton boton--primario" type="submit" disabled={!listo}>
            {generando ? "Generando preguntas…" : "Generar quiz"}
            {!generando && <span aria-hidden="true"> →</span>}
          </button>
          <button className="enlace" type="button" onClick={onVerHistorial}>
            Ver quizzes anteriores
          </button>
        </div>
      </form>

      <p className="letra-pequena">
        Si hay una clave de IA configurada, las preguntas las propone un modelo y el
        servidor valida el JSON antes de guardarlo. Sin clave (o si el modelo falla), un
        generador local determinista mantiene la app funcionando.
      </p>
    </article>
  );
}
