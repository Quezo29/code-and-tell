# Guion del Code & Tell · Repaso.

**Duración objetivo: 5:45** (límite 5–8 minutos). 7 diapositivas. Una demo en vivo.

> Idea que debe quedar: **la IA propone, el servidor valida y decide.**
> Las respuestas correctas nunca llegan al navegador antes de calificar.

---

## Antes de entrar

- [ ] `cd code-and-tell` y `npm run demo`; abrir http://localhost:3000.
- [ ] Verificar la cabecera: «API en línea · IA: modelo · memoria» (con Groq) o
      «IA: local» (sin clave).
- [ ] `npm test` en verde (13/13) por si preguntan; no hace falta mostrarlo salvo en
      la diapositiva de evidencia.
- [ ] Cerrar pestañas, silenciar notificaciones, zoom del navegador al 110 %.
- [ ] Tener abierto el editor en `server/src/quiz/servicio.ts` y
      `server/src/generador/generador.ts` para el bloque de código.
- [ ] Subir la presentación a D2L **antes** del 9 de diciembre.
- [ ] Plan B: un video de 60–90 s con la demo, por si falla la red o el proyector.

---

## Estructura y tiempos

| # | Diapositiva | Tiempo | Acumulado |
| --- | --- | --- | --- |
| 1 | Título y tesis | 0:25 | 0:25 |
| 2 | El problema y la promesa | 0:35 | 1:00 |
| 3 | Demo en vivo | 1:40 | 2:40 |
| 4 | Arquitectura en una imagen | 0:40 | 3:20 |
| 5 | Decisión 1: calificar en el servidor | 0:50 | 4:10 |
| 6 | Decisión 2: la IA es una dependencia | 0:55 | 5:05 |
| 7 | Evidencia y cierre | 0:40 | 5:45 |

Deja 2 minutos de margen para preguntas. No llenes los 8: el límite se castiga.

---

## Diapositiva 1 · Título

**En pantalla**

> # repaso.
> ### La IA propone, el servidor decide.
> Code & Tell · Ricardo Quezada · Desarrollo Web 3 · 9 dic 2026

**Di**

> «Buenos días. Esto es Repaso: pego mis apuntes, la app me hace un quiz y me lo
> califica. Suena simple, pero esconde una decisión de diseño sobre la que quiero
> hablar: qué hacemos cuando la IA es solo una parte de la app y no la autoridad.»

---

## Diapositiva 2 · El problema

**En pantalla**

> Leer apuntes es pasivo.
> Escribir preguntas a mano toma tiempo.
>
> **Repaso. convierte apuntes en un quiz calificado.**
>
> React · Express · Node · MongoDB · IA opcional

**Di**

> «Todos hemos estudiado leyendo diapositivas y sintiendo que entendemos. Hacer
> preguntas funciona mejor, pero escribirlas es tedioso. Repaso automatiza ese paso.
> Es una app MERN pequeña, no un CRUD de clase: un flujo, tres pantallas, y una regla
> de ingeniería que la hace interesante.»

---

## Diapositiva 3 · Demo en vivo

**En pantalla (mientras cambias a la app)**

> Demo
> 1. Pegar apuntes → 2. Responder → 3. Ver explicaciones
>
> *Si algo falla: video de respaldo.*

**Guion exacto de la demo**

1. Señala la cabecera: «API en línea, IA modelo o local, memoria. El modelo está
   configurado, pero la app no depende de él: si falla, cae al generador local».
2. Clic en **Usar apuntes de ejemplo**. Muestra el tema y los apuntes cargados.
3. Deja 5 preguntas y pulsa **Generar quiz**. Mientras carga: «el servidor manda los
   apuntes al modelo con un prompt que exige JSON; si no responde, arma preguntas
   locales de completar».
4. Responde rápido, con una respuesta incorrecta a propósito. No leas todas en voz
   alta: «respondo cinco y envío».
5. Pulsa **Calificar respuestas**. Muestra el puntaje, la respuesta correcta y la
   explicación de la que fallaste.
6. Vuelve a la diapositiva. **No** entres al historial ni generes otro quiz; el tiempo
   no alcanza.

**Di al cerrar la demo**

> «Fíjense en lo que no pasó: el navegador nunca supo cuál era la respuesta correcta
> hasta que envié el intento. De eso trata la siguiente diapositiva.»

---

## Diapositiva 4 · Arquitectura

**En pantalla (diagrama de bloques)**

```
React + Vite
   │  POST /api/quizzes  { tema, apuntes, cantidad }
   ▼
Express + TypeScript
   ├── validación de entrada
   ├── generador
   │     ├── modelo (JSON estricto)  ← opcional
   │     └── generador local         ← fallback
   ├── calificación (aquí viven las respuestas)
   └── repositorio
         ├── memoria                 ← demo
         └── MongoDB / Mongoose      ← persistencia
```

**Di**

> «Tres capas. React solo pinta y envía. Express valida, genera y califica. El
> repositorio tiene un contrato y dos adaptadores: memoria para la demo, MongoDB para
> persistir. La IA entra por el generador, nunca directo al cliente ni a la base de
> datos.»

---

## Diapositiva 5 · Decisión 1: las soluciones no viajan

**En pantalla**

```ts
// quiz/servicio.ts
export function aQuizPublico(quiz: QuizInterno): QuizPublico {
  return {
    id: quiz.id,
    tema: quiz.tema,
    cantidad: quiz.preguntas.length,
    preguntas: quiz.preguntas.map(({ id, enunciado, opciones }) => ({
      id,
      enunciado,
      opciones,
    })),
    fuente: quiz.fuente,
    creadoEn: quiz.creadoEn,
    mejorPuntaje: quiz.mejorPuntaje,
  };
  // indiceCorrecto y explicacion se quedan en el servidor
}
```

> El cliente puede inspeccionar la red. No puede leer lo que no recibe.

**Di**

> «Cada quiz se transforma antes de responder. La pregunta pública tiene enunciado y
> opciones; el índice correcto y la explicación se quedan en el servidor. La
> calificación es una comparación del lado del servidor. Esto no es seguridad
> criptográfica, es diseño: no hay nada que copiar. Si el usuario abre DevTools, ve
> preguntas, no respuestas.»

---

## Diapositiva 6 · Decisión 2: la IA es una dependencia no confiable

**En pantalla**

```ts
if (efectivo === "local") return { preguntas: generarLocal(entrada), fuente: "local" };

try {
  const preguntas = await generarConModelo(entrada);
  return { preguntas, fuente: "modelo" };
} catch (error) {
  console.warn("modelo no disponible, uso el generador local");
  return { preguntas: generarLocal(entrada), fuente: "local" };
}
```

> Del modelo solo aceptamos JSON que cumpla el contrato:
> 3+ preguntas · 4 opciones únicas · índice 0–3 · explicación
>
> Timeout, error HTTP, JSON roto → **fallback local determinista**.

**Di**

> «La tentación es confiar en el modelo. Aquí no. La respuesta del modelo se parsea,
> se valida pregunta por pregunta y se descarta si no cumple. Si el proveedor falla,
> hay timeout o el JSON viene envuelto en markdown, la app responde igual con el
> generador local. La demo nunca se queda en blanco, y el usuario ve qué generador
> está activo. La IA no es la app: es una dependencia con plan B.»

---

## Diapositiva 7 · Evidencia y cierre

**En pantalla**

> **13/13 pruebas**
> Vitest + Supertest · sin servicios externos
>
> CA-01 generar · CA-02 validar · CA-03 calificar
> CA-04 404 · CA-05 fallback
>
> «La IA propone, el servidor decide.»

**Di**

> «La especificación se escribió antes que el código y cada criterio tiene pruebas.
> Trece pruebas cubren generación, validación, calificación, 404 y el fallback. Lo que
> me llevo del curso es esto: una app con IA no es un prompt; es una arquitectura que
> decide qué confía, qué valida y qué nunca muestra. Gracias. ¿Preguntas?»

---

## Preguntas probables (y respuestas cortas)

**¿Cómo evitas que el modelo invente cosas?**
El prompt lo limita a los apuntes, pero la validación actual es estructural, no
semántica: verifico forma, cantidad, unicidad e índices. La verdad de la explicación
todavía requiere revisión humana. Es una limitación que reconocería en la demo.

**¿Por qué no usaste el SDK del proveedor?**
`fetch` nativo basta. Con `AI_BASE_URL` funciona con cualquier proveedor compatible y
no agrego una dependencia para una sola llamada.

**¿Y MongoDB?**
`RepositorioRepaso` tiene dos implementaciones. Sin `MONGODB_URI` uso memoria para que
la demo no dependa de internet; con la cadena de Atlas, quizzes e intentos persisten.

**¿Esto se puede hacer trampa?**
El cliente no recibe soluciones antes de calificar. Para verlas hay que enviar un
intento, y el intento queda registrado; con ese feedback se pueden aprender las
respuestas y reintentar. El diseño evita la fuga pasiva, no el abuso activo. En
producción agregaría autenticación, rate limiting y cuotas.

**¿Cuánto cuesta la IA?**
Es opcional. La demo puede correr en modo local sin costo; con Groq, cada quiz son 3–8
preguntas en una sola llamada corta.

**¿Usaste IA para programar?**
Sí, como copiloto: la especificación y los tests fueron la red de seguridad. La app en
sí usa IA en tiempo de ejecución solo si hay clave. Esa separación —IA para construir,
IA para operar— también es parte de la charla.

**¿Por qué no streaming?**
El contrato es un JSON estructurado. El streaming complica la validación y la UX no lo
necesita: el usuario espera un quiz, no tokens.

---

## Mapa al rubric (10 puntos)

| Criterio probable | Dónde se cubre |
| --- | --- |
| Relación clara con IA | Diapositivas 1, 6 y demo: generación + validación + fallback |
| Tecnologías del curso | React, TypeScript, Express, Node, Mongoose, pruebas |
| Algo funcionando o código | Demo en vivo y fragmentos reales de `servicio.ts` y `generador.ts` |
| Claridad y tiempo | Guion de 5:45, una sola idea por diapositiva |
| Material subido a D2L | PDF exportado de esta presentación + enlace/código |
