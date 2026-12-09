import type { Salud } from "../types";

interface Props {
  salud: Salud | null;
  enInicio: boolean;
  onInicio: () => void;
}

export function Cabecera({ salud, enInicio, onInicio }: Props) {
  return (
    <header className="cabecera">
      <button className="marca" type="button" onClick={onInicio} aria-label="Volver al inicio">
        repaso<span className="marca__punto">.</span>
      </button>

      <p className="cabecera__lema">apuntes → preguntas → memoria</p>

      <div className="estado" aria-label="Estado del sistema">
        <span className={`chip ${salud ? "chip--ok" : "chip--espera"}`}>
          <i aria-hidden="true" />
          {salud ? "API en línea" : "API sin conexión"}
        </span>
        {salud && (
          <>
            <span className="chip">
              {salud.generador === "modelo" ? "IA: modelo" : "IA: local"}
            </span>
            <span className="chip">
              {salud.persistencia === "mongodb" ? "MongoDB" : "memoria"}
            </span>
          </>
        )}
      </div>

      {!enInicio && (
        <button className="boton boton--cabecera" type="button" onClick={onInicio}>
          Nuevo quiz
        </button>
      )}
    </header>
  );
}
