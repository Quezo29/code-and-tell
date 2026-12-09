export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <div className="hero__marco">
        <div className="hero__contenido">
          <p className="sobrelinea sobrelinea--clara">Code &amp; Tell · Desarrollo Web 3</p>
          <h1 id="hero-titulo">
            Convierte tus apuntes
            <br />
            en un quiz<span className="punto">.</span>
          </h1>
          <p className="hero__entradilla">
            Pega un texto de clase, elige cuántas preguntas quieres y responde. El
            servidor arma el quiz, guarda las respuestas correctas y califica tu intento.
          </p>
          <div className="hero__acciones">
            <a className="boton boton--rojo" href="#crear">
              Empezar ahora
            </a>
            <a className="hero__enlace" href="#historial">
              Ver historial
            </a>
          </div>
        </div>

        <div className="hero__cifras" aria-label="Datos del proyecto">
          <div className="hero__cifra">
            <strong>13/13</strong>
            <span>pruebas en verde</span>
          </div>
          <div className="hero__cifra">
            <strong>100%</strong>
            <span>calificado en el servidor</span>
          </div>
          <div className="hero__cifra">
            <strong>0</strong>
            <span>claves necesarias para la demo</span>
          </div>
        </div>
      </div>
    </section>
  );
}
