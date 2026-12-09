# Notas de presentación · Repaso.

**Code & Tell · Desarrollo Web 3 · USFQ**  
**Ricardo Quezada** · miércoles 9 de diciembre de 2026  
5–8 minutos · 10 puntos · individual · entrega en D2L

> **Tesis:** la IA propone, el servidor valida y decide.  
> Las respuestas correctas no llegan al navegador antes de calificar.

Estas notas acompañan a `docs/presentacion.md` (guion de diapositivas) y a
`docs/presentacion.html` (deck). Sirven para estudiar el proyecto, ensayar la demo y
responder preguntas. Si hay una contradicción entre este texto y el repositorio, gana
el repositorio.

**Ruta rápida**

- Si tienes 2 minutos: lee las secciones 1, 5, 7, 8 y 14.
- Si tienes 10 minutos: lee todo menos el glosario.
- Antes de entrar: revisa la sección 17 (checklist).

---

## 1. Resumen en 30 segundos

> «Repaso. convierte apuntes en un quiz. Pego un texto de clase, elijo 3, 5 u 8
> preguntas, respondo y el servidor califica. La IA es opcional: si hay un modelo
> configurado, propone las preguntas; si falla, un generador local determinista
> mantiene la app en pie. Lo importante es la división de responsabilidades: la IA
> propone, el servidor valida y decide. Las respuestas correctas nunca llegan al
> navegador antes de calificar.»

**Cinco ideas para recordar**

1. Es un flujo MERN completo, no el CRUD de clase: generar → responder → calificar.
2. La IA es una dependencia reemplazable, no el centro de la app.
3. El servidor custodia la clave y califica; el cliente solo recibe la vista pública.
4. El fallback local hace que la demo funcione sin clave, sin internet y sin MongoDB.
5. La especificación y los 13 tests convierten las promesas en algo verificable.

---

## 2. La consigna y cómo la cumple el proyecto

La consigna de Code & Tell pide una presentación **individual**, de **5 a 8 minutos**,
sobre **IA aplicada al desarrollo web**, que valga **10 puntos** y cuyo contenido se
suba a **D2L**. El tema debe cumplir tres condiciones:

1. estar relacionado con inteligencia artificial;
2. integrar tecnologías del curso: MongoDB, Express, React, Node, Claude Code, el
   harness o SDD;
3. poder mostrarse funcionando o con código en 5 a 8 minutos.

Una de las opciones sugeridas por la consigna es exactamente **«IA dentro de una app
MERN: un endpoint de Express que llama a un modelo y una pantalla de React que lo
usa»**. Repaso. es esa opción, llevada a un flujo completo.

| Requisito | Cómo lo cumple Repaso. |
| --- | --- |
| Tema de IA | Un modelo propone preguntas a partir de apuntes; el servidor valida el JSON y decide si lo acepta. |
| Tecnologías del curso | React 19 + TypeScript + Vite; Node.js + Express + TypeScript; Mongoose/MongoDB opcional; Git; SDD; Vitest + Supertest. |
| Algo funcionando | Demo en vivo: pegar apuntes, generar, responder y calificar. |
| Código mostrable | `server/src/quiz/servicio.ts` y `server/src/generador/generador.ts`. |
| Individual y 5–8 min | Un solo presentador, guion de 5:45, siete diapositivas. |
| Entrega en D2L | PDF del deck + enlace al repositorio. |

**No es el CRUD de clase.** El CRUD de clase administra entidades; aquí el producto es
un recorrido de estudio con una dependencia de IA, una regla de no filtración y una
calificación server-side. El repositorio es una capa de arquitectura, no el producto.

---

## 3. Problema, usuario y alcance

| Elemento | Definición |
| --- | --- |
| Problema | Leer apuntes es pasivo; escribir preguntas a mano toma tiempo. |
| Usuario | Un estudiante que tiene apuntes en texto y quiere practicar antes de un examen. |
| Promesa | Pegar apuntes → recibir un quiz → responder → obtener puntaje y explicaciones. |
| Diferencial | Las soluciones no viajan al navegador; la IA es opcional y tiene plan B. |

**Historias de usuario de la spec**

| ID | Historia | Dónde se ve |
| --- | --- | --- |
| US-01 | Pegar apuntes y elegir cuántas preguntas quiero. | Formulario de inicio. |
| US-02 | Responder y recibir puntaje con explicaciones. | Pantalla de quiz y resultado. |
| US-03 | Volver a un quiz anterior y ver mi mejor puntaje. | Historial lateral. |
| US-04 | Que la app funcione sin clave de IA ni base de datos. | Modo local + memoria. |

**Fuera de alcance** (explícito en `docs/especificacion.md`): autenticación y cuentas,
edición de preguntas generadas, subida de PDF, notificaciones, repaso espaciado y panel
de temas débiles. Reconocer los límites también es parte de la nota.

---

## 4. Flujo del usuario

| Paso | Pantalla | Acción del usuario | Respuesta de la app |
| --- | --- | --- | --- |
| 1 | Inicio | Pega tema y apuntes, elige 3, 5 u 8, pulsa **Generar quiz**. | Valida, genera y guarda el quiz; pasa a la pantalla de preguntas. |
| 2 | Quiz | Elige una opción A–D por pregunta; el botón se habilita al responder todas. | Muestra el progreso «x de n respondidas». |
| 3 | Resultado | Pulsa **Calificar respuestas**. | Muestra puntaje /100, aciertos, mejor puntaje y explicación por pregunta. |
| 4 | Historial | Abre un quiz anterior. | Carga el quiz público y permite reintentarlo; conserva el mejor puntaje. |

**Etiquetas reales de la interfaz**

- Cabecera: `repaso.` · lema «apuntes → preguntas → memoria» · chips **API en línea**,
  **IA: modelo** o **IA: local**, **memoria** o **MongoDB**.
- Formulario: «paso 1 · tus apuntes», «Tema del repaso», «Tus apuntes», «Cantidad de
  preguntas», «Usar apuntes de ejemplo», «Generar quiz».
- Quiz: «paso 2 · responde sin mirar los apuntes», «Calificar respuestas».
- Resultado: «paso 3 · resultado», «Intentar de nuevo», «Nuevo quiz».
- Historial: «Historial», con tema, cantidad, fecha, fuente (`IA` o `local`) y mejor
  puntaje (`nuevo` si aún no hay intento).

**Validación en el cliente:** tema de 2–80 caracteres, apuntes de 40–4000, cantidad
3/5/8. No reemplaza la validación del servidor; solo evita enviar formularios
incompletos. El servidor vuelve a validar todo.

---

## 5. Flujo técnico de una petición

### 5.1 Crear el quiz

```
POST /api/quizzes
{ "tema": "El Event Loop", "apuntes": "...", "cantidad": 5 }
```

1. `express.json({ limit: "64kb" })` parsea el cuerpo. `cors()` permite el origen del
   cliente en desarrollo. `requestId` asigna un UUID y `logger` mide la duración.
2. La ruta `/api/quizzes` delega en `ControladorRepaso.crear`.
3. El controlador llama a `ServicioRepaso.crearQuiz` y responde `201` con `{ quiz }`.
4. El servicio ejecuta `validarEntradaQuiz`:
   - cuerpo objeto, no arreglo;
   - `tema` string de 2–80 caracteres;
   - `apuntes` string de 40–4000 caracteres;
   - `cantidad` numérica igual a 3, 5 u 8;
   - recorta espacios y devuelve una `EntradaQuiz` tipada.
5. El servicio llama al generador:
   - si hay clave y el modo no es `local`, intenta el modelo;
   - si no, o si el modelo falla, usa `generarLocal`.
6. El generador devuelve `{ preguntas, fuente }`, con `fuente: "modelo" | "local"`.
7. El repositorio guarda el quiz **interno**: preguntas con `indiceCorrecto` y
   `explicacion`, `fuente`, `creadoEn`, `mejorPuntaje: null`.
8. `aQuizPublico` transforma el quiz interno en público: conserva `id`, `tema`,
   `cantidad`, `preguntas` (solo `id`, `enunciado`, `opciones`), `fuente`, `creadoEn`
   y `mejorPuntaje`. **Nunca** incluye `indiceCorrecto` ni `explicacion`.
9. React recibe el quiz y cambia la pantalla a `quiz`.

Respuesta pública, en forma resumida:

```json
{
  "quiz": {
    "id": "uuid",
    "tema": "El Event Loop",
    "cantidad": 5,
    "preguntas": [
      { "id": "uuid", "enunciado": "...", "opciones": ["...", "...", "...", "..."] }
    ],
    "fuente": "modelo",
    "creadoEn": "2026-12-09T...",
    "mejorPuntaje": null
  }
}
```

### 5.2 Responder y calificar

```
POST /api/quizzes/:id/intentos
{ "respuestas": [2, 0, 3, 1, 0] }
```

1. El servicio busca el quiz interno por id. Si no existe: `404`.
2. `validarRespuestas` exige exactamente `n` respuestas (una por pregunta) y que cada
   una sea un entero entre 0 y 3. Si no: `400`.
3. Compara cada respuesta con `pregunta.indiceCorrecto`.
4. Construye la retroalimentación: `indice`, `correcta`, `indiceCorrecto`,
   `explicacion`.
5. Calcula `correctas`, `total` y `puntaje = Math.round((correctas / total) * 100)`.
6. Guarda el intento con `repo.crearIntento`.
7. El repositorio actualiza `mejorPuntaje` **solo si el nuevo puntaje es mayor**.
8. Responde `201` con `{ intento, retroalimentacion, quiz }`. La clave y la explicación
   aparecen **recién aquí**, después de calificar.
9. React muestra el resultado; el historial se recarga en segundo plano.

### 5.3 Consultas auxiliares

| Método | Ruta | Qué devuelve | Qué no devuelve |
| --- | --- | --- | --- |
| `GET` | `/api/salud` | estado, persistencia, generador efectivo, hora | nada sensible |
| `GET` | `/api/quizzes` | resúmenes ordenados por fecha | preguntas ni soluciones |
| `GET` | `/api/quizzes/:id` | quiz público | `indiceCorrecto`, `explicacion` |
| `POST` | `/api/quizzes` | quiz público recién creado | soluciones |
| `POST` | `/api/quizzes/:id/intentos` | intento + feedback + quiz | nada antes de calificar |

### 5.4 Diagrama de una línea

```
React ──POST /api/quizzes──▶ Express ──validar──▶ generador
                                                  ├─ modelo (Groq) ──validar JSON──┐
                                                  └─ local (fallback) ◀────────────┘
                                                        │
                                                        ▼
                                                  repositorio (memoria | MongoDB)
React ◀──quiz público sin soluciones───────────────────┘

React ──POST /api/quizzes/:id/intentos──▶ Express ──comparar con la clave guardada──▶
        ◀──puntaje + respuesta correcta + explicación (solo después de calificar)────┘
```

---

## 6. Arquitectura por capas

```
client/  React + Vite + TypeScript
   │  fetch tipado
   ▼
server/
   ├── config/env.ts              variables de entorno
   ├── middlewares/               requestId · logger · errorHandler · CORS · JSON
   ├── quiz/
   │     ├── rutas.ts             endpoints
   │     ├── controlador.ts       HTTP → servicio
   │     ├── servicio.ts          reglas + calificación
   │     └── validacion.ts        entrada y respuestas
   ├── generador/
   │     └── generador.ts         modelo + validación + fallback local
   ├── repositorio/
   │     ├── repositorio.ts       contrato
   │     ├── memoria.ts           adaptador demo
   │     ├── mongo.ts             adaptador Mongoose
   │     └── index.ts             selección por entorno
   └── __tests__/                 13 pruebas
```

| Capa | Responsabilidad | No debería saber |
| --- | --- | --- |
| Cliente | Pintar, validar lo básico, enviar y mostrar. | Prompt, clave, MongoDB. |
| Rutas | Declarar métodos y paths. | Reglas de negocio. |
| Controlador | Traducir HTTP ↔ servicio; `next(error)`. | Mongo, proveedor de IA. |
| Servicio | Validar reglas, orquestar, calificar. | Express, Mongoose, Groq. |
| Generador | Prompt, llamada, validación, fallback. | HTTP, base de datos. |
| Repositorio | Guardar y recuperar. | IA, Express. |
| Config | Leer y validar entorno. | Conectar o llamar. |
| Middlewares | Preocupaciones transversales. | Reglas de negocio. |

**Por qué esta forma**

- **Rutas → controlador → servicio**: el controlador solo conoce `req`, `res` y
  `next`; el servicio no sabe que existe HTTP. Eso permite probar el servicio con
  Supertest a través de la app, o con dobles directamente.
- **Contratos**: `RepositorioRepaso` y `GeneradorPreguntas` son interfaces. El servicio
  depende de la interfaz, no de la implementación. Es inversión de dependencias.
- **Composición**: `crearApp({ repo, generador })` inyecta las piezas. En producción,
  `index.ts` arma el repositorio real y el generador real; en tests, memoria y local.
- **Errores**: `ApiError` lleva un status explícito; el `errorHandler` centraliza la
  respuesta `{ error, requestId }`. `SyntaxError` de JSON → 400; `ValidationError` de
  Mongoose → 400; `CastError` → 400 o 404 según el adaptador; desconocido → 500.
- **Trazabilidad**: `requestId` asigna `X-Request-Id` a cada petición y lo incluye en
  los errores. Es el mismo `id` que aparece en los logs.

**Archivos que conviene abrir si piden código**

- `server/src/quiz/servicio.ts`: `aQuizPublico` y `responder`.
- `server/src/generador/generador.ts`: prompt, `normalizarPreguntas`, fallback.
- `server/src/repositorio/repositorio.ts`: contrato.
- `server/src/__tests__/repaso.test.ts`: los 13 tests.
- `client/src/App.tsx`: máquina de estados de tres pantallas.

---

## 7. Generación con IA

### 7.1 Configuración actual

La app usa una API **compatible con OpenAI** para que el proveedor sea reemplazable.
La configuración vive en `server/.env` (ignorado por Git) y se lee en
`server/src/config/env.ts`.

| Variable | Valor actual en la demo | Para qué |
| --- | --- | --- |
| `AI_MODE` | `auto` | `local` nunca llama al modelo; `auto`/`modelo` usan el modelo si hay clave. |
| `AI_BASE_URL` | `https://api.groq.com/openai/v1` | Endpoint compatible con `/chat/completions`. |
| `AI_MODEL` | `openai/gpt-oss-120b` | Modelo que propone las preguntas. |
| `AI_TIMEOUT_MS` | `30000` | Corte por timeout; el valor por defecto del código es 20 s. |
| `AI_API_KEY` | configurada (no se muestra) | Autenticación con el proveedor. |
| `MONGODB_URI` | no configurada | Sin ella, la demo usa memoria. |

Sin `.env`, la app arranca con **memoria + generador local**. Ese es el modo
reproducible: no necesita clave, internet ni Atlas. Con `.env` y clave, intenta el
modelo; si algo falla, vuelve al local.

> **Cuidado al presentar:** nunca abras `server/.env` ni muestres la clave. Si alguien
> pide verla, di que está fuera de Git y que solo se muestra el nombre de la variable.

### 7.2 El prompt

El `PROMPT_SISTEMA` le pide al modelo actuar como un profesor que convierte apuntes en
un quiz y devolver **solo un objeto JSON válido**, sin markdown ni texto extra:

```json
{
  "preguntas": [
    {
      "enunciado": "...",
      "opciones": ["...", "...", "...", "..."],
      "indiceCorrecto": 0,
      "explicacion": "..."
    }
  ]
}
```

Reglas del prompt:

- cada pregunta se basa **solo** en los apuntes recibidos;
- exactamente 4 opciones, una sola correcta;
- `indiceCorrecto` entero de 0 a 3;
- prohibido «todas las anteriores», «ninguna de las anteriores» y opciones repetidas;
- español, preguntas claras y explicación breve que cite la idea de los apuntes;
- no inventar datos que no estén en los apuntes.

El mensaje de usuario incluye el tema, la cantidad pedida y los apuntes. La llamada usa
`temperature: 0.4`, `fetch` nativo y `AbortSignal.timeout(env.aiTimeoutMs)`.

**Por qué `fetch` y no un SDK:** una sola llamada no justifica una dependencia; con
`AI_BASE_URL` el mismo código funciona con OpenAI, Groq u otro proveedor compatible.

### 7.3 Validación de la respuesta del modelo

El modelo es una fuente **no confiable**. El servidor no guarda lo que llegue: lo
parsea, lo normaliza y lo filtra.

1. ¿La respuesta HTTP fue 2xx? Si no, se lanza un error con el status y un fragmento
   del cuerpo (máximo 200 caracteres).
2. ¿Existe `choices[0].message.content`? Si no, se lanza un error.
3. `extraerJSON`:
   - recorta espacios;
   - quita un fence de markdown ```json ... ``` si existe;
   - toma desde el primer `{` hasta el último `}`;
   - `JSON.parse`.
4. `normalizarPreguntas` revisa cada pregunta:
   - `enunciado` string de 8–400 caracteres;
   - exactamente 4 opciones, todas strings no vacías;
   - 4 opciones **únicas** comparadas en minúsculas y sin espacios extra;
   - `indiceCorrecto` entero entre 0 y 3;
   - `explicacion` string de 10–600 caracteres.
5. Las preguntas inválidas se descartan. Si quedan **menos de 3 válidas**, se lanza un
   error y entra el fallback. Si hay más de las pedidas, se corta en `cantidad`.

**Lo que este filtro sí garantiza:** forma, cantidad mínima, unicidad de opciones,
índice en rango y explicación presente.  
**Lo que no garantiza:** que la respuesta marcada como correcta sea verdadera. La
validación es **estructural, no semántica**. Esa es la limitación más importante y la
diría sin que me la pregunten.

### 7.4 Fallback local determinista

Si el modelo falla, `generarLocal` construye preguntas de completar a partir de los
apuntes:

- divide el texto en oraciones de 40–280 caracteres;
- extrae palabras de 5+ letras y descarta palabras vacías;
- elige una palabra candidata por oración, única en esa oración;
- arma tres distractores con el resto del vocabulario y un relleno;
- mezcla las opciones con un generador pseudoaleatorio sembrado con un hash;
- crea el enunciado `Completa la idea: “...”` y una explicación que cita la oración
  original;
- si no alcanzan 3 preguntas, responde `422` con un mensaje claro;
- si hay menos oraciones que las pedidas, devuelve las que pudo armar (mínimo 3) y la
  interfaz muestra la cantidad real.

Es **determinista** en contenido y orden para la misma entrada (los ids son UUID
nuevos). No depende de internet. Ese es el plan B de la demo y la razón por la que
`npm run demo` funciona en cualquier laptop.

### 7.5 Por qué Groq

La primera integración fue con OpenAI. La clave devolvía **HTTP 429 “no credits
remaining”**. Groq expone el mismo contrato `/chat/completions`, así que el cambio fue
solo de variables de entorno: `AI_BASE_URL`, `AI_MODEL` y la clave. No se tocó la
lógica de la app. El modelo actual es `openai/gpt-oss-120b`.

Prueba de humo real (no un mock): 5 preguntas, `fuente: "modelo"`, alrededor de 2
segundos, y la respuesta pública solo con `id`, `enunciado` y `opciones`. La app no se
cayó y el flujo completo siguió funcionando.

**Si Groq falla o el modelo desaparece:** el `catch` usa el generador local; el quiz se
marca `fuente: "local"`. Cambiar de proveedor es configuración, no reescritura.

### 7.6 Qué ve el usuario

| Lugar | Señal |
| --- | --- |
| Cabecera | Chip **IA: modelo** o **IA: local** según `fuenteEfectiva()`. |
| Subtítulo del quiz | «escritas por un modelo» o «generadas localmente». |
| Historial | `IA` o `local` en la metadata de cada quiz. |
| `/api/salud` | `generador: "modelo" o "local"`; `persistencia: "mongodb" o "memoria"`. |

Esto es **observabilidad honesta**: el usuario sabe qué camino produjo el quiz. La
señal confiable por quiz es `fuente`; `/api/salud` es optimista porque solo mira la
configuración (si hay clave, dice `modelo`, aunque la llamada pueda fallar después).

---

## 8. Calificación en el servidor

### 8.1 Dos representaciones

```ts
// Solo en el servidor
interface PreguntaInterna {
  id: string;
  enunciado: string;
  opciones: string[];
  indiceCorrecto: number; // 0–3
  explicacion: string;
}

// Lo que viaja al navegador
interface PreguntaPublica {
  id: string;
  enunciado: string;
  opciones: string[];
}
```

`aQuizPublico` construye el objeto público **campo por campo**. No hace
`...pregunta`, porque un spread arrastraría campos internos hoy o en el futuro. Esa
decisión es deliberada: la lista de lo que se publica es explícita.

### 8.2 Fórmula y mejor puntaje

```ts
const puntaje = Math.round((correctas / total) * 100);
```

- 3 preguntas: 0, 33, 67 o 100.
- 5 preguntas: múltiplos de 20.
- 8 preguntas: 12.5 se redondea; el puntaje siempre es entero.

`mejorPuntaje` se actualiza solo si el nuevo puntaje es mayor. Un intento peor no baja
el récord. El test `CA-03` cubre exactamente ese caso.

### 8.3 Por qué no se pueden leer las respuestas antes

- El navegador recibe `QuizPublico`, no `QuizInterno`.
- La clave y la explicación viven en el servidor y en la base de datos.
- La comparación ocurre después de `POST /api/quizzes/:id/intentos`.
- Recién en la respuesta de ese endpoint viajan `indiceCorrecto` y `explicacion`.

**No es seguridad criptográfica**: es diseño de flujo. Si alguien abre DevTools, ve
preguntas y opciones, no soluciones. Si alguien llama a la API, no obtiene la clave sin
enviar un intento.

### 8.4 El límite honesto

Sin autenticación ni rate limiting, un usuario podría enviar un intento cualquiera,
recibir la clave en el feedback y reintentar para obtener 100. El diseño evita la
**fuga pasiva**; no evita el **abuso activo**. En producción agregaría autenticación,
cuotas por usuario y rate limiting. También podría no devolver la clave en intentos
incorrectos, pero eso empeora la experiencia de estudio; es un trade-off.

---

## 9. Persistencia

### 9.1 El contrato

```ts
interface RepositorioRepaso {
  crearQuiz(datos: QuizParaGuardar): Promise<QuizInterno>;
  obtenerQuiz(id: string): Promise<QuizInterno | null>;
  listarQuizzes(): Promise<ResumenQuiz[]>;
  crearIntento(datos: IntentoParaGuardar): Promise<Intento>;
  actualizarMejorPuntaje(quizId: string, puntaje: number): Promise<void>;
}
```

El servicio solo conoce esta interfaz. No sabe si detrás hay un arreglo en memoria o
MongoDB. Esa es la misma idea de capas de la clase de Express: separar la regla de
negocio del mecanismo de persistencia.

### 9.2 Memoria (por defecto)

- Arreglos `quizzes` e `intentos`.
- `crearQuiz` genera UUID, `creadoEn` ISO y `mejorPuntaje: null`.
- `listarQuizzes` devuelve resúmenes; el historial se pierde al reiniciar.
- Es el modo de la demo: cero configuración, cero dependencia de red.

### 9.3 MongoDB / Mongoose (opcional)

Con `MONGODB_URI`, `crearRepositorio` conecta con `serverSelectionTimeoutMS: 8_000` y
falla rápido si no puede. La base por defecto es `repaso`.

| Colección | Campos principales | Decisión |
| --- | --- | --- |
| `Quiz` | `tema`, `apuntes`, `preguntas[]`, `fuente`, `creadoEn`, `mejorPuntaje` | Preguntas **embebidas**. |
| `Intento` | `quizId` (ref), `respuestas`, `correctas`, `total`, `puntaje`, `creadoEn` | Intentos **referenciados**. |

- `PreguntaSchema` usa `_id: false` y `versionKey: false`; `indiceCorrecto` tiene
  `min: 0` y `max: 3`.
- `QuizSchema` valida `fuente` con `enum: ["modelo", "local"]` y `mejorPuntaje` entre 0
  y 100.
- `IntentoSchema` indexa `quizId`; un quiz puede tener muchos intentos.
- `obtenerQuiz` convierte un `CastError` de id inválido en `null`, para que el
  adaptador se comporte como memoria y el servicio responda `404`, no `500`.

**Por qué embeber preguntas:** se leen y escriben junto con el quiz, son pocas (3–8) y
no tienen vida propia. **Por qué referenciar intentos:** son muchos por quiz, crecen
con el uso y se consultan aparte. Es la decisión de modelado de la semana 6.

### 9.4 Estado honesto de MongoDB

El adaptador está implementado y compila; las pruebas usan memoria para no depender de
servicios externos. **No hay una prueba de integración contra un Atlas real en este
entorno.** Si preguntan, lo digo: es una de las cosas que haría antes de producción,
junto con un test de integración y un índice para ordenar por `creadoEn`.

---

## 10. Frontend

### 10.1 Máquina de estados

`client/src/App.tsx` modela las pantallas con una unión discriminada:

```ts
type Pantalla =
  | { tipo: "inicio" }
  | { tipo: "quiz"; quiz: QuizPublico }
  | {
      tipo: "resultado";
      quiz: QuizPublico;
      resultado: ResultadoIntento;
      respuestas: number[];
    };
```

No hay router ni Redux. Para tres pantallas y un flujo lineal, el estado local alcanza.
`pantalla.tipo` permite renderizado condicional seguro y el compilador obliga a tratar
cada caso.

### 10.2 Hooks y estado

| Hook | Uso |
| --- | --- |
| `useState` | `salud`, `historial`, `pantalla`, `generando`, `calificando`, `error`; selección del quiz. |
| `useEffect` | Cargar salud e historial al montar; volver arriba al cambiar de pantalla. |
| `useCallback` | Estabilizar `cargarHistorial` para el efecto. |
| `useMemo` | Calcular «respondidas» sin recorrer el arreglo en cada render. |

El formulario es controlado: cada input actualiza estado y el botón se habilita con
`temaValido && apuntesValidos && !generando`. El quiz guarda un arreglo de índices
seleccionados y exige una respuesta por pregunta antes de enviar.

### 10.3 Cliente HTTP

`client/src/api/repasoApi.ts`:

- `BASE = import.meta.env.VITE_API_URL ?? ""` (mismo origen por defecto);
- `pedir<T>` agrega `Content-Type` si hay cuerpo, captura errores de red con un mensaje
  claro, intenta leer `{ error }` del cuerpo y lanza `Error` con ese mensaje;
- funciones tipadas: `obtenerSalud`, `listarQuizzes`, `obtenerQuiz`, `crearQuiz`,
  `enviarRespuestas`.

En desarrollo, Vite hace proxy de `/api` a `http://localhost:3000`
(`client/vite.config.ts`). En producción, Express sirve `client/dist` y hace fallback a
`index.html` para las rutas del SPA. Un solo proceso, un solo origen.

### 10.4 Accesibilidad y diseño

- Opciones con `role="radio"`, `aria-checked` y `radiogroup`; progreso con
  `aria-live="polite"`; marcador con `aria-label`; encabezados semánticos y botones
  reales.
- Diseño responsive probado en escritorio y móvil.
- Identidad inspirada en USFQ: rojo `#E11B22`, tinta `#1E1E1E`, Lato + Zalando Sans
  Expanded, botones tipo pill y hero oscuro. Variables CSS en `client/src/styles.css`.
- No hice una auditoría formal con lector de pantalla; es una mejora posible, no una
  promesa.

---

## 11. Material del curso aplicado

| Semana / clase | Concepto del curso | Dónde se aplica en Repaso. |
| --- | --- | --- |
| Semana 1 · clase 1 | Cambio de paradigma e ingeniería agéntica | IA como dependencia en runtime; IA como copiloto en la construcción; auditar el resultado. |
| Semana 1 · clase 2 | Git y GitHub | Repositorio público, commits, rama `design`, merge a `main`, remoto en GitHub. |
| Semana 2 · clase 1 | JavaScript avanzado: async/await, Event Loop, closures | `async/await` en servicio y generador; `AbortSignal.timeout`; no bloquear el hilo. |
| Semana 2 · clase 2 | TypeScript | Interfaces de dominio, tipos de entrada/salida, build con `tsc`. |
| Semana 3 · clase 1 | TypeScript para estructuras reales: genéricos, uniones | `Pantalla` como unión discriminada; `Cantidad = 3, 5 u 8`; `pedir<T>` genérico. |
| Semana 3 · clase 2 | Node.js, npm y modelo orientado a eventos | Runtime Node, scripts npm, `randomUUID`, servidor HTTP, operaciones asíncronas. |
| Semana 4 · clase 1 | Express y patrón de middleware | `crearApp`, `Router`, `cors`, `express.json`, `requestId`, `logger`, `errorHandler`. |
| Semana 4 · clase 2 | APIs REST y consumo desde React | Recursos `/api/quizzes`, verbos, status 201/400/404/422, cliente `fetch` tipado. |
| Semana 5 · clases 1–2 | NoSQL, MongoDB y CRUD | Repositorio, documentos, adaptador Mongoose, operaciones de creación/consulta. |
| Semana 6 · clase 1 | Modelado con Mongoose | `Schema`, `required`, `enum`, `min/max`, `trim`, `_id: false`, embeber vs. referenciar. |
| Semana 6 · clase 2 | Express + MongoDB + Mongoose | Adaptador conectado detrás del contrato; conexión fail-fast; `dbName`. |
| Semana 7 | React + TypeScript y consumo de APIs | Componentes tipados, hooks, formulario controlado, estados de carga/error, API client. |
| Clase de despliegue | Un repo, build y Render | `npm run build`; Express sirve `client/dist`; `npm run demo` en un solo proceso. |
| Semana 11 · clase 1 | Harness Engineering y Spec-Driven Development | Spec antes del código; criterios Given/When/Then; tests como sensor; auditoría. |
| Semana 13 · clase 1 | Proyecto final y diseño en SDD | Sistema visual, pulido de frontend y disciplina de alcance. |
| Clase 17 | Entender, diagnosticar y verificar una app MERN | `requestId`, taxonomía de errores, tests, verificación por HTTP. |
| Semana 15 · clase 1 | Code & Tell | Esta presentación: IA + MERN + demo + 5–8 min. |

**Conceptos que puedo nombrar sin dudar**

- Middleware con firma `(req, res, next)` y error handler de cuatro argumentos.
- REST: sustantivos, verbos, códigos de estado, JSON, separación cliente/servidor.
- Mongoose: esquema, validación, documento embebido, referencia con `ObjectId`.
- React: componente, props, estado, efecto, render condicional, lista con `key`.
- TypeScript: `interface`, `type`, unión, genérico, `unknown` y narrowing.
- SDD: historia → criterio de aceptación → spec → test.
- Git: rama, commit, merge fast-forward, remoto.
- Pruebas: Vitest, Supertest, `describe/it/expect`, fake de `fetch`.

**Cómo lo digo en una frase:** «Repaso. usa el stack MERN del curso, pero no para otro
CRUD: para un flujo de estudio donde la IA propone, el servidor valida y la
especificación se convierte en pruebas.»

---

## 12. Spec-Driven Development y pruebas

`docs/especificacion.md` se escribió **antes** del código y se mantuvo como contrato.
Contiene problema, usuario, cuatro historias, fuera de alcance, cinco criterios de
aceptación, contrato de datos, requisitos no funcionales y definición de terminado.

| Criterio | Qué verifica | Tests |
| --- | --- | --- |
| CA-01 | Crear quiz, cantidad solicitada en el caso de prueba, sin filtrar soluciones, `requestId`. | 2 |
| CA-02 | Apuntes cortos, cantidad inválida, JSON mal formado, 422 por pocas ideas. | 4 |
| CA-03 | Puntaje 100, mejor puntaje no baja, respuestas incompletas/fuera de rango. | 3 |
| CA-04 | 404 al consultar o responder un quiz inexistente. | 1 |
| CA-05 | Modelo válido, fallback por error HTTP, fallback por JSON inválido. | 3 |

**Total: 13 pruebas.** Corren con Vitest + Supertest, sin servicios externos:

- la app se crea con `crearApp({ repo: new RepositorioMemoria(), generador: crearGenerador({ modo: "local" }) })`;
- los tests del modelo inyectan un `fetchImpl` falso que devuelve JSON bueno, un 502 o
  texto inválido;
- no se llama a Groq ni a MongoDB en la suite.

**Por qué importa:** el curso insiste en convertir un deseo vago en un criterio
verificable. Aquí cada promesa de la presentación tiene un test o una verificación
manual. La IA puede ayudar a escribir, pero la responsabilidad de aceptar el resultado
sigue siendo humana.

**Comandos de evidencia**

```powershell
npm test        # 13/13
npm run build   # servidor + cliente
npm run demo    # build + servidor en http://localhost:3000
```

---

## 13. Límites, riesgos y decisiones conscientes

| Límite | Estado / por qué | Qué haría con más tiempo |
| --- | --- | --- |
| Validación estructural, no semántica | El modelo puede marcar una respuesta incorrecta como correcta; el servidor valida forma, no verdad. | Verificación de grounding, revisión humana, segundo modelo auditor. |
| Sin autenticación ni rate limiting | Es una demo; la API es pública. | Auth, cuotas, rate limiting. |
| Posible abuso activo | Enviar intentos para descubrir la clave y reintentar. | No revelar la clave en intentos incorrectos o limitar intentos. |
| Mongo sin prueba de integración | El adaptador compila; los tests usan memoria. | Test con Atlas o MongoDB Memory Server. |
| `mejorPuntaje` no atómico | Es read-modify-save; con intentos concurrentes podría perderse una actualización. | `findByIdAndUpdate` con `$max` o transacción. |
| El generador puede devolver menos preguntas de las pedidas | Local devuelve hasta N (mínimo 3) y el modelo se acepta con ≥3 válidas; la UI muestra la cantidad real. | Exigir exactamente N o reintentar/fallback. |
| `/api/salud` optimista | Dice `modelo` si hay clave, aunque la llamada falle. | Health check real o reportar el último error. |
| Apuntes enviados al proveedor | Privacidad: en modo modelo, el texto sale de la máquina. | Consentimiento, redacción, modo local por defecto. |
| CORS abierto | Práctico para demo. | Allowlist de orígenes. |
| Sin PDF, cuentas ni repaso espaciado | Fuera de alcance explícito. | Extensión natural del producto. |
| Sin E2E ni auditoría formal de accesibilidad | Se probó el flujo por HTTP y visualmente. | Playwright + auditoría con lector de pantalla. |
| Timeout de 30 s en la demo | Si la red se cuelga, el fallback puede tardar. | Bajar a 8–12 s y reintentar una vez. |

**La frase para cerrar una pregunta difícil:** «Es una limitación conocida, está fuera
del alcance del MVP y la dejé documentada; en producción la resolvería con X.»

---

## 14. Guion de demo

### 14.1 Antes de entrar

- [ ] `cd code-and-tell` y `npm run demo`; abrir <http://localhost:3000>.
- [ ] Verificar la cabecera: **API en línea**, **IA: modelo** (con Groq) o **IA: local**
      (sin clave), **memoria** (sin `MONGODB_URI`).
- [ ] Verificar `/api/salud`: `persistencia` y `generador` coherentes.
- [ ] Probar una generación real de 5 preguntas y confirmar `fuente: "modelo"`; si no,
      el fallback local también sirve, pero hay que saber qué decir.
- [ ] `npm test` en verde (13/13), por si preguntan; no hace falta mostrarlo.
- [ ] `npm run build` sin errores.
- [ ] Abrir el editor en `server/src/quiz/servicio.ts` y
      `server/src/generador/generador.ts` para el bloque de código.
- [ ] Cerrar pestañas, silenciar notificaciones, zoom del navegador al 110 %.
- [ ] Subir el deck a D2L **antes** del 9 de diciembre.
- [ ] Tener un video de respaldo de 60–90 s por si falla la red o el proyector.
- [ ] No abrir `server/.env` ni mostrar la clave.

**Plan B de red:** si el wifi está dudoso, cambia `AI_MODE=local` en `server/.env`,
reinicia y presenta en modo local desde el inicio. La app funciona igual; el quiz se
marca `fuente: "local"`. Otra opción: video + capturas.

### 14.2 Tiempos

| # | Diapositiva | Tiempo | Acumulado |
| --- | --- | --- | --- |
| 1 | Título y tesis | 0:25 | 0:25 |
| 2 | Problema y promesa | 0:35 | 1:00 |
| 3 | Demo en vivo | 1:40 | 2:40 |
| 4 | Arquitectura | 0:40 | 3:20 |
| 5 | Decisión 1: calificar en el servidor | 0:50 | 4:10 |
| 6 | Decisión 2: la IA es una dependencia | 0:55 | 5:05 |
| 7 | Evidencia y cierre | 0:40 | 5:45 |

Deja 2 minutos de margen para preguntas. No llenes los 8: el límite se castiga.

### 14.3 Demo paso a paso

1. **Cabecera.** «API en línea; IA modelo o local; memoria. El modelo está configurado,
   pero la app no depende de él: si falla, cae al generador local.»
2. **Usar apuntes de ejemplo.** Muestra el tema «El Event Loop» y los apuntes cargados.
3. **Elegir 5 y generar.** Mientras carga: «El servidor manda los apuntes al modelo con
   un prompt que exige JSON; cuando vuelve, valida cada pregunta. Si algo no cumple,
   arma preguntas locales de completar.»
4. **Responder.** Responde rápido, con una incorrecta a propósito. No leas todas en voz
   alta: «respondo cinco y envío».
5. **Calificar.** Muestra el puntaje, la respuesta correcta y la explicación de la que
   fallaste. «Fíjense en lo que no pasó: el navegador nunca supo la respuesta correcta
   hasta que envié el intento.»
6. **Cerrar.** Vuelve a la diapositiva. No entres al historial ni generes otro quiz; el
   tiempo no alcanza. Si sobra tiempo, menciona que el historial conserva el mejor
   puntaje.

### 14.4 Frases que conviene tener memorizadas

- «La IA propone, el servidor valida y decide.»
- «Las respuestas correctas no viajan al navegador antes de calificar.»
- «La IA es una dependencia, no la autoridad.»
- «Si el modelo falla, la app no se cae: cambia a local y lo dice.»
- «La validación es estructural; la verdad semántica todavía necesita revisión humana.»
- «No es un CRUD: es un flujo de estudio con una regla de diseño.»

### 14.5 Qué no hacer

- No decir «la IA califica»: califica el servidor.
- No decir «es 100 % seguro»: es seguro por diseño de flujo, no criptográfico.
- No decir «MongoDB está probado en Atlas» si no lo está.
- No prometer que el modelo nunca se equivoca.
- No debuggear en vivo si el modelo falla: el fallback es parte de la historia.
- No mostrar la clave ni el `.env`.
- No leer las diapositivas palabra por palabra.

---

## 15. Preguntas probables (y respuestas)

### Producto

**¿Qué es Repaso. en una frase?**  
Una app MERN que convierte apuntes en un quiz de opción múltiple y califica el intento
en el servidor; la IA propone las preguntas, pero el servidor valida y decide.

**¿Por qué alguien lo usaría?**  
Porque leer apuntes es pasivo y escribir preguntas a mano es lento. Repaso. convierte
una sesión de estudio en un quiz corto con explicaciones.

**¿No es otro CRUD?**  
No. El CRUD de clase administra entidades; aquí el producto es generar → responder →
calificar, con una dependencia de IA, validación de JSON y una regla de no filtración.
El repositorio es una capa, no el producto.

**¿Qué queda fuera?**  
Cuentas, PDFs, edición de preguntas, repaso espaciado y panel de temas débiles. Está
explícito en la spec para no inflar el alcance.

**¿Por qué 3, 5 u 8?**  
Son sesiones cortas; acotan costo y latencia, y el generador local necesita al menos 3
oraciones. La cantidad es una unión de TypeScript: `Cantidad = 3 | 5 | 8`.

### IA

**¿Dónde está la IA?**  
En `server/src/generador/generador.ts`. El endpoint `POST /api/quizzes` llama a un
proveedor compatible con OpenAI; el cliente nunca habla con el modelo. La IA propone
preguntas, opciones, índice correcto y explicación.

**¿Qué modelo usas?**  
En la demo, Groq con `openai/gpt-oss-120b`, en
`https://api.groq.com/openai/v1`. Es configurable por `.env`: `AI_BASE_URL`,
`AI_MODEL`, `AI_API_KEY`, `AI_MODE` y `AI_TIMEOUT_MS`.

**¿Por qué Groq y no OpenAI?**  
OpenAI me devolvió HTTP 429 sin crédito. Groq usa el mismo contrato
`/chat/completions`, así que cambié variables de entorno, no código. Probé 5 preguntas
reales: `fuente: "modelo"`, alrededor de 2 segundos.

**¿Cómo evitas que el modelo invente?**  
El prompt lo limita a los apuntes y le prohíbe inventar; además valido la estructura:
4 opciones únicas, índice 0–3, explicación y longitudes. Pero la validación es
estructural, no semántica: no puedo garantizar que la clave sea verdadera. Por eso la
revisión humana sigue siendo necesaria.

**¿Qué pasa si el modelo falla?**  
Timeout, HTTP distinto de 2xx, contenido vacío, JSON inválido o menos de 3 preguntas
válidas → `catch` → generador local. El quiz se marca `fuente: "local"`. La app no se
cae.

**¿Cómo validas el JSON?**  
`extraerJSON` quita fences de markdown y toma del primer `{` al último `}`;
`normalizarPreguntas` revisa objeto, arreglo, enunciado 8–400, exactamente 4 opciones
no vacías y únicas, índice entero 0–3 y explicación 10–600. Descarta inválidas; si
quedan menos de 3, fallback.

**¿Y si devuelve menos preguntas de las pedidas?**  
El generador local devuelve hasta la cantidad pedida; si no alcanzan 3, responde 422.
El modelo se acepta si entrega al menos 3 válidas; la UI muestra la cantidad real. Si
quisiera exactitud estricta, exigiría N y caería al local. Es un trade-off consciente.

**¿Y si devuelve más?**  
Se corta en `cantidad`; las extra se ignoran.

**¿Por qué no usas el SDK del proveedor?**  
`fetch` nativo alcanza para una llamada; no agrego una dependencia. `AI_BASE_URL` me
deja cambiar de proveedor sin tocar código.

**¿Por qué no streaming?**  
El contrato es un JSON estructurado; el streaming complica el parseo y la validación, y
la UX no necesita tokens. El usuario espera un quiz, no texto.

**¿Por qué no RAG o fine-tuning?**  
Los apuntes son de hasta 4000 caracteres y caben en un prompt; RAG sería infraestructura
extra para este alcance. Fine-tuning no hace falta para una tarea de formato y
extracción; prompt + validación + fallback es suficiente.

**¿Cuánto tarda o cuesta?**  
Una llamada por quiz, de 3–8 preguntas; en la prueba, alrededor de 2 segundos. El modo
local no tiene costo; el costo del modelo depende del proveedor. El diseño minimiza a
una llamada corta.

**¿Y la privacidad?**  
En modo modelo, los apuntes se envían al proveedor. No pegues datos sensibles. En modo
local nada sale de la máquina. Lo diría explícitamente en una versión de producción.

**¿La IA califica?**  
No. La IA propone también el índice correcto; el servidor lo guarda como dato interno y
califica contra él. El servidor decide qué acepta y cuándo revela; no verifica la
verdad semántica de la clave. Esa distinción es importante.

**¿Cómo sé si usó IA?**  
`fuente` es `modelo` o `local`; se ve en la cabecera, en el subtítulo del quiz y en el
historial. `/api/salud` reporta el generador efectivo, pero es optimista: si hay clave
dice `modelo`; la señal confiable por quiz es `fuente`.

### Backend

**¿Cómo se califica?**  
El servidor busca el quiz interno, valida N respuestas enteras 0–3, compara con
`indiceCorrecto`, calcula `round(correctas / total * 100)`, guarda el intento y
actualiza `mejorPuntaje` solo si sube. Recién ahí devuelve la clave y la explicación.

**¿Se ven las respuestas en DevTools?**  
Antes de enviar, no. `aQuizPublico` construye explícitamente id, enunciado y opciones;
no hace spread. `indiceCorrecto` y `explicacion` viven solo en `QuizInterno`, en el
servidor.

**¿Se puede hacer trampa?**  
Inspeccionar la red no sirve. Sí se puede abusar de la API: enviar un intento
cualquiera, recibir la clave en el feedback y reintentar; sin auth ni rate limit es
posible. El diseño evita la fuga pasiva, no el abuso activo. En producción: auth, rate
limit y cuotas.

**¿Cómo manejas errores?**  
`ApiError` lleva status; el `errorHandler` responde `{ error, requestId }`. JSON mal
formado → 400; validación de Mongoose → 400; CastError → 400 o 404 según el adaptador;
desconocido → 500. Cada request tiene `X-Request-Id`.

**¿Qué middleware usaste?**  
`cors`, `express.json({ limit: "64kb" })`, `requestId`, `logger`, `errorHandler` y un
404 final. El orden importa: parser antes de rutas, error handler al final.

**¿Por qué capas?**  
Rutas → controlador → servicio → generador/repositorio. El controlador solo traduce
HTTP; el servicio contiene reglas; el repositorio y el generador son contratos. Así
puedo probar con memoria y un fake de `fetch`, y cambiar Mongo o proveedor sin tocar el
servicio.

**¿Cómo se conecta React con Express?**  
En desarrollo, Vite hace proxy de `/api` al puerto 3000. En producción, `npm run build`
y Express sirve `client/dist` con fallback a `index.html`; mismo origen. El cliente usa
`fetch` tipado en `client/src/api/repasoApi.ts`.

### Datos

**¿MongoDB o memoria?**  
Sin `MONGODB_URI`, memoria; con URI, Mongoose. La demo usa memoria para no depender de
internet o Atlas. El contrato `RepositorioRepaso` es el mismo.

**¿Por qué no siempre MongoDB?**  
Reproducibilidad: la demo arranca en cualquier laptop sin configurar Atlas. Mongo es la
persistencia real cuando se configura.

**¿Probaste Atlas?**  
El adaptador está implementado y compila; las pruebas usan memoria. No probé una
conexión Atlas real en este entorno. Si preguntan, lo digo: es una de las cosas que
haría antes de producción; el arranque falla rápido si la URI no conecta.

**¿Embed o reference?**  
Preguntas embebidas en el quiz: se leen y escriben juntas, son 3–8 y no tienen vida
propia. Intentos referenciados por `quizId`: muchos por quiz, crecen y se consultan
aparte. Esa es la decisión de modelado de la semana 6.

**¿Qué pasa si el id es inválido?**  
En memoria no existe → 404. En Mongo, `findById` lanza `CastError`; el adaptador lo
convierte en `null` → 404, para que el contrato sea consistente.

**¿Se guardan los intentos?**  
Sí, todos; la UI solo muestra el mejor puntaje. En Mongo hay colección `Intento`; en
memoria, un arreglo. No hay endpoint para listar intentos; es una mejora posible.

### Frontend

**¿Por qué React?**  
Es el stack del curso y el modelo de componentes encaja: formulario, quiz, resultado e
historial. Con TypeScript tipé las props y el contrato de la API.

**¿Por qué no Redux o Router?**  
Tres pantallas y estado local; una unión discriminada `Pantalla` en `App.tsx` alcanza.
Redux sería sobreingeniería. Router sería útil para URLs compartibles; no está en el
alcance.

**¿Accesibilidad y responsive?**  
Uso `radiogroup`/`radio`, `aria-checked`, `aria-live` para el progreso, `aria-label`
para el marcador, encabezados semánticos y botones reales. Probé escritorio y móvil. No
hice una auditoría formal con lector de pantalla; es una mejora.

**¿Y el diseño?**  
La identidad se inspira en USFQ: rojo `#E11B22`, tinta `#1E1E1E`, Lato + Zalando Sans
Expanded, botones tipo pill y hero oscuro. La idea es que se vea como producto, no como
el CRUD de clase.

**¿Por qué el nombre Repaso.?**  
Es corto, en español, y describe la acción: repasar antes de un examen. El punto es
parte de la marca.

### Curso y meta

**¿Qué material del curso aplica?**  
Semana 1: ingeniería agéntica y Git; semana 2: async/await y TypeScript; semana 3:
uniones, genéricos y Node; semana 4: Express/middleware y REST; semanas 5–6:
MongoDB/Mongoose; semana 7: React + TS; semana 11: SDD; clase de despliegue: build de un
solo servicio; semana 15: esta presentación. La tabla completa está en la sección 11.

**¿Usaste IA para programar?**  
Sí, como copiloto: para explorar, escribir borradores y revisar. La spec y los 13 tests
fueron la red de seguridad. Separo IA para construir de IA para operar: la app solo usa
IA en runtime si hay clave.

**¿Cómo verificaste que funciona?**  
`npm test` 13/13, `npm run build`, flujo HTTP completo (salud → crear → responder),
prueba real con Groq (`fuente: "modelo"`) y revisión visual en escritorio y móvil. No
hay tests E2E de navegador; es una mejora.

**¿Qué fue lo más difícil?**  
El contrato con el modelo: aceptar JSON sucio sin romper la app y decidir qué hacer
cuando no cumple. También la separación para que las respuestas no se filtren.

**¿Qué harías con más tiempo?**  
Auth y rate limiting; test de integración con Mongo; validación semántica o grounding;
subida de PDF; tipos compartidos entre cliente y servidor; observabilidad; un E2E con
Playwright.

**¿Qué aprendiste?**  
Que una app con IA no es un prompt: es una arquitectura que decide qué confía, qué
valida y qué nunca muestra. La IA es una dependencia, no la autoridad.

**¿Por qué este tema?**  
La consigna sugería «IA dentro de una app MERN» y quería mostrar algo funcionando, no
solo teoría. Repaso. es pequeño pero completo: React, Express, Node, Mongo opcional, IA
y tests.

**¿No es solo un wrapper del modelo?**  
No: el wrapper es una parte. Alrededor hay validación estricta, fallback determinista,
calificación server-side, persistencia con contrato, UI y pruebas. La IA es una
dependencia reemplazable.

**¿Está desplegado?**  
La demo que presento corre local en `localhost:3000` y el repositorio está público. El
build sigue el patrón de un solo servicio de la clase de despliegue: Express sirve el
cliente compilado y se puede desplegar en Render con las variables de entorno. No
presento una URL pública porque la entrega es la demo y el repo.

**¿Dónde está el repo?**  
<https://github.com/Quezo29/code-and-tell>. Está público; el `.env` con la clave no se
sube.

**¿Puedo ver el código?**  
Sí: `server/src/quiz/servicio.ts` para la vista pública y la calificación;
`server/src/generador/generador.ts` para el prompt, la validación y el fallback;
`server/src/__tests__/repaso.test.ts` para los 13 tests.

**¿Qué pasa si no hay internet?**  
Modo local: `AI_MODE=local` o sin clave. La app genera con el generador determinista y
todo el flujo funciona; el historial queda en memoria. Si el modelo está configurado y
la red se cuelga, el fallback entra después del timeout.

**¿Qué pasa si MongoDB no está?**  
Memoria. La app arranca igual; el historial se pierde al reiniciar.

**¿Por qué no usaste Claude Code o un harness?**  
La consigna permite integrar MongoDB, Express, React, Node, Claude Code, el harness o
SDD. Yo integré MERN + SDD; el harness fue parte del flujo de trabajo, no del runtime.
El foco de la demo es la IA dentro de la app.

### Chuleta de respuestas de 10 segundos

| Pregunta | Respuesta |
| --- | --- |
| ¿Qué hace? | Apuntes → quiz → respuesta → calificación server-side. |
| ¿Dónde está la IA? | En el generador del servidor; el cliente nunca llama al modelo. |
| ¿Qué modelo? | Groq, `openai/gpt-oss-120b`, configurable por `.env`. |
| ¿Y si falla? | Fallback local determinista; `fuente: "local"`. |
| ¿La IA califica? | No; el servidor califica con la clave que guardó. |
| ¿Se ven las respuestas? | No antes de enviar; `aQuizPublico` las omite. |
| ¿Es seguro? | Seguro por diseño de flujo; falta auth/rate limit para producción. |
| ¿Por qué no OpenAI? | La clave dio 429 sin crédito; Groq es compatible. |
| ¿MongoDB? | Opcional; sin URI, memoria; con URI, Mongoose. |
| ¿Tests? | 13/13 con Vitest + Supertest, sin servicios externos. |
| ¿Es un CRUD? | No; es un flujo de estudio con IA y calificación. |
| ¿Qué aprendiste? | La IA es una dependencia, no la autoridad. |

---

## 16. Glosario

| Término | Definición corta |
| --- | --- |
| **MERN** | MongoDB, Express, React y Node.js; el stack del curso. |
| **API REST** | Interfaz HTTP con recursos, verbos y códigos de estado. |
| **Endpoint** | URL + método que expone una operación de la API. |
| **Middleware** | Función `(req, res, next)` que procesa la petición antes de la ruta o centraliza errores. |
| **Controlador** | Capa que traduce HTTP a llamadas del servicio. |
| **Servicio** | Capa con reglas de negocio; no sabe de Express ni de Mongo. |
| **Repositorio** | Contrato de persistencia; aquí tiene adaptadores de memoria y Mongo. |
| **Contrato / interfaz** | Conjunto de métodos que una pieza debe cumplir; permite cambiar implementaciones. |
| **Inyección de dependencias** | Pasar las piezas desde afuera (`crearApp({ repo, generador })`) en vez de crearlas dentro. |
| **Fallback** | Plan B cuando la dependencia principal falla; aquí, generador local. |
| **Timeout** | Límite de tiempo para una operación; se implementa con `AbortSignal.timeout`. |
| **Validación estructural** | Verifica forma, tipos y rangos; no verifica que el contenido sea verdadero. |
| **Validación semántica** | Verifica que el significado sea correcto; aquí no está implementada. |
| **Fuente** | `modelo` o `local`; indica qué generador produjo el quiz. |
| **Request ID** | UUID por petición para trazabilidad en logs y errores. |
| **SDD** | Spec-Driven Development: idea → PRD → historia → criterio → spec → código. |
| **Given/When/Then** | Formato de criterio de aceptación: dado un contexto, cuando ocurre algo, entonces se espera un resultado. |
| **Vitest** | Runner de pruebas del servidor. |
| **Supertest** | Librería para probar endpoints HTTP sin levantar un puerto real. |
| **Mongoose** | ODM de MongoDB; define esquemas, validaciones y modelos. |
| **Embed vs. reference** | Guardar documentos dentro de otro (embed) o guardar una referencia por id (reference). |
| **CORS** | Política del navegador para permitir peticiones entre orígenes distintos. |
| **Vite** | Bundler/dev server del cliente; hace proxy de `/api` en desarrollo. |
| **Variable de entorno** | Configuración externa al código (`.env`), como claves y URIs. |
| **Rate limiting** | Límite de peticiones por usuario/IP para evitar abuso. |
| **RAG** | Retrieval-Augmented Generation: recuperar contexto antes de generar; no se usa aquí. |
| **Streaming** | Enviar la respuesta token por token; no se usa porque el contrato es JSON. |

---

## 17. Checklist final

### Antes del 9 de diciembre

- [ ] Nombre correcto en el deck: **Ricardo Quezada**.
- [ ] Deck actualizado: la cabecera puede decir **IA: modelo** o **IA: local**; no
      afirmar que siempre es local.
- [ ] `npm test` → 13/13.
- [ ] `npm run build` → sin errores.
- [ ] `npm run demo` → app en <http://localhost:3000>.
- [ ] Generación real de 5 preguntas → `fuente: "modelo"` (o fallback local probado).
- [ ] Flujo completo probado: ejemplo → generar → responder → calificar → historial.
- [ ] Ensayo cronometrado: 5:45–6:00, con margen para preguntas.
- [ ] Video de respaldo de 60–90 s.
- [ ] Deck y enlace del repo subidos a D2L.
- [ ] Repo público y README con instrucciones.
- [ ] `.env` fuera de Git; clave no visible en capturas.
- [ ] Pestañas cerradas, notificaciones silenciadas, zoom 110 %.
- [ ] Agua y respiración antes de entrar.

### Durante

- [ ] Abrir con la tesis, no con la historia del proyecto.
- [ ] Demo: una sola toma, sin debuggear.
- [ ] Arquitectura en una imagen; dos decisiones; evidencia; cierre.
- [ ] Decir «la IA propone, el servidor valida y decide» al menos dos veces.
- [ ] Si algo falla, señalar el fallback como parte del diseño.
- [ ] Terminar con «¿Preguntas?» y agradecer.

### Después

- [ ] Anotar las preguntas que no supe responder.
- [ ] Compartir el repo con quien lo pida.
- [ ] Revisar si D2L quedó con el archivo correcto.

---

## 18. Evidencia rápida

**Repositorio:** <https://github.com/Quezo29/code-and-tell>

**Archivos clave**

| Archivo | Qué muestra |
| --- | --- |
| `README.md` | Arranque, stack, API, configuración, decisiones. |
| `docs/especificacion.md` | Criterios de aceptación y contrato de datos. |
| `docs/presentacion.md` | Guion de 5:45 y preguntas. |
| `docs/presentacion.html` | Deck de siete diapositivas. |
| `docs/peticiones.http` | Solicitudes de ejemplo para la API. |
| `server/src/quiz/servicio.ts` | `aQuizPublico` y calificación. |
| `server/src/generador/generador.ts` | Prompt, validación, fallback. |
| `server/src/repositorio/` | Contrato y adaptadores. |
| `server/src/__tests__/repaso.test.ts` | 13 pruebas. |
| `client/src/App.tsx` | Máquina de estados y flujo. |

**Comandos**

```powershell
npm run demo    # build + app completa en http://localhost:3000
npm test        # 13/13
npm run build   # servidor + cliente
```

**API de ejemplo**

```powershell
Invoke-RestMethod http://localhost:3000/api/salud

$body = @{
  tema = "El Event Loop"
  apuntes = "JavaScript es un lenguaje de un solo hilo. El Event Loop coordina la pila de llamadas, la cola de microtareas y la cola de macrotareas. Las promesas se resuelven en la cola de microtareas, que tiene prioridad sobre setTimeout. Node.js usa libuv para delegar operaciones de entrada y salida. Una operación bloqueante detiene todo el hilo principal y afecta a las demás peticiones."
  cantidad = 5
} | ConvertTo-Json

Invoke-RestMethod http://localhost:3000/api/quizzes -Method Post `
  -ContentType "application/json; charset=utf-8" -Body $body
```

**Medición de la última prueba de humo:** 5 preguntas, `fuente: "modelo"`, ~2 s, y la
respuesta pública solo con `id`, `enunciado` y `opciones`.

---

## 19. Mapa a la consigna (10 puntos)

| Criterio de la consigna | Dónde se cubre |
| --- | --- |
| Relación clara con IA | Generación con modelo, validación estricta, fallback y tesis. |
| Tecnologías del curso | React, Express, Node, TypeScript, MongoDB/Mongoose, Git, SDD y pruebas. |
| Algo funcionando o código | Demo en vivo + fragmentos reales de `servicio.ts` y `generador.ts`. |
| Claridad y tiempo | Guion de 5:45, siete diapositivas, una idea por bloque. |
| Material en D2L | PDF del deck + enlace al repositorio. |
| Individual | Una sola persona presenta y un tema propio. |

**Cierre memorizado:**

> «La especificación se escribió antes que el código y cada criterio tiene pruebas.
> Trece pruebas cubren generación, validación, calificación, 404 y el fallback. Lo que
> me llevo del curso es esto: una app con IA no es un prompt; es una arquitectura que
> decide qué confía, qué valida y qué nunca muestra. La IA propone, el servidor valida
> y decide. Gracias. ¿Preguntas?»
