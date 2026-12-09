# Repaso.

**Code & Tell · IA dentro de una app MERN**
Desarrollo Web 3 · Stack MERN · USFQ

> Pega tus apuntes. Recibe un quiz. Responde. El servidor califica.

Repaso. es una app pequeña y completa: convierte un bloque de apuntes en un quiz de
opción múltiple, lo presenta en React y califica cada intento en Express. La IA es
opcional: si hay una clave configurada, un modelo propone las preguntas; si no, un
generador local determinista mantiene la demo en pie.

La tesis del proyecto: **la salida de un modelo es entrada no confiable**. La IA
propone, el servidor valida y decide. Las respuestas correctas nunca llegan al
navegador antes de calificar.

> Notas de estudio, mapa al curso y respuestas largas para preguntas:
> [`docs/notas-presentacion.md`](docs/notas-presentacion.md).

---

## Lo que se puede mostrar en 5 minutos

1. Pegar apuntes (o usar el ejemplo incluido) y elegir 3, 5 u 8 preguntas.
2. Generar el quiz y responderlo.
3. Ver el puntaje, la respuesta correcta y una explicación por pregunta.
4. Abrir el historial: cada quiz conserva su mejor puntaje.
5. Enseñar el código clave: `quiz/servicio.ts` (vista pública sin soluciones),
   `generador/generador.ts` (validación del JSON y fallback) y los tests.

---

## Stack

| Capa | Tecnología | Rol |
| --- | --- | --- |
| Frontend | React 19 + TypeScript + Vite | Formulario, quiz, resultados, historial |
| Backend | Node.js + Express + TypeScript | Validación, generación, calificación |
| Persistencia | Mongoose / MongoDB Atlas (opcional) | Quizzes e intentos |
| IA | API compatible con OpenAI (opcional) | Propuesta de preguntas |
| Pruebas | Vitest + Supertest | 13 pruebas de API y generador |

Sin base de datos y sin clave de IA la app **funciona igual**: usa un repositorio en
memoria y el generador local. Eso hace la demo reproducible en cualquier laptop.

---

## Arranque rápido

Requisitos: Node.js 20 o superior (probado con Node 22).

```powershell
cd "code-and-tell"
npm install
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173 (Vite hace proxy de `/api` al puerto 3000)
- API: http://localhost:3000/api/salud

### Demo de un solo comando (compilada)

```powershell
npm run demo
```

Compila servidor y cliente, y Express sirve la app completa en
**http://localhost:3000**. Es el modo recomendado para presentar: un solo proceso,
sin ventanas de Vite.

### Pruebas

```powershell
npm test
```

13 pruebas: generación, validación de entrada, calificación, 404, contrato del
modelo, fallback ante errores HTTP y fallback ante JSON inválido.

---

## Configuración opcional

Copia `server/.env.example` a `server/.env`. Todo tiene valores por defecto.

### IA

| Variable | Por defecto | Uso |
| --- | --- | --- |
| `AI_MODE` | `auto` | `auto` usa el modelo si hay clave; `modelo` lo exige y cae al local; `local` nunca llama a un modelo |
| `AI_API_KEY` | vacío | Clave de un proveedor compatible con OpenAI |
| `AI_BASE_URL` | `https://api.openai.com/v1` | Cambia el proveedor sin tocar código |
| `AI_MODEL` | `gpt-4o-mini` | Modelo a usar |
| `AI_TIMEOUT_MS` | `20000` | Corte por timeout |

Con `AI_MODE=local` o sin clave, la API reporta `generador: "local"` en `/api/salud`
y la cabecera de la app lo muestra. No se promete un modelo que no existe.

### MongoDB

| Variable | Uso |
| --- | --- |
| `MONGODB_URI` | Cadena de Atlas o MongoDB local. Si falta, se usa memoria |
| `MONGODB_DB` | Nombre de la base (por defecto `repaso`) |

Con MongoDB, los quizzes y sus mejores puntajes sobreviven al reinicio. Los intentos
también se guardan, aunque la interfaz solo muestra el mejor puntaje por quiz.

---

## API

| Método | Ruta | Cuerpo | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/salud` | — | Estado, persistencia y generador efectivo |
| `POST` | `/api/quizzes` | `{ tema, apuntes, cantidad }` | `201 { quiz }` sin soluciones |
| `GET` | `/api/quizzes` | — | `{ quizzes }` con resúmenes |
| `GET` | `/api/quizzes/:id` | — | `{ quiz }` sin soluciones |
| `POST` | `/api/quizzes/:id/intentos` | `{ respuestas: number[] }` | `201 { intento, retroalimentacion, quiz }` |

Reglas principales:

- `tema`: 2–80 caracteres.
- `apuntes`: 40–4000 caracteres.
- `cantidad`: 3, 5 u 8.
- `respuestas`: un índice 0–3 por pregunta, en orden.
- Errores de negocio: `400` (entrada inválida), `404` (no existe), `422` (los apuntes
  no alcanzan para 3 preguntas).
- Cada respuesta de error es JSON `{ error, requestId }`.

La respuesta pública de un quiz incluye `id`, `tema`, `cantidad`, `preguntas`
(`id`, `enunciado`, `opciones`), `fuente`, `creadoEn` y `mejorPuntaje`. **Nunca**
incluye `indiceCorrecto` ni `explicacion`; eso solo aparece al enviar un intento.

---

## Estructura

```
code-and-tell/
├── client/                 # React + Vite
│   └── src/
│       ├── App.tsx         # Máquina de estados: inicio → quiz → resultado
│       ├── api/            # Cliente HTTP tipado
│       └── components/     # Formulario, quiz, resultado, historial, cabecera
├── server/
│   └── src/
│       ├── config/env.ts   # Lectura y validación del entorno
│       ├── generador/      # Modelo + validación JSON + generador local
│       ├── quiz/           # Servicio, controlador, rutas y validación
│       ├── repositorio/    # Contrato + adaptadores memoria / MongoDB
│       ├── middlewares/    # requestId, logger, manejo de errores
│       └── __tests__/      # 13 pruebas con Vitest + Supertest
└── docs/
    ├── especificacion.md      # Criterios de aceptación (Given/When/Then)
    ├── notas-presentacion.md  # Notas de estudio, mapa al curso y Q&A
    ├── presentacion.md        # Guion de 5:45 + checklist
    ├── presentacion.html      # Diapositivas listas para presentar (abrir en el navegador)
    └── peticiones.http        # Solicitudes de ejemplo para probar la API
```

### Presentar

Abre `docs/presentacion.html` en el navegador y pulsa **F11**. Se navega con las
flechas; se imprime o exporta a PDF desde el mismo navegador (Ctrl + P) para subirlo a
D2L. El guion con tiempos, demo paso a paso y preguntas probables está en
`docs/presentacion.md`; las notas de estudio y las respuestas largas, en
`docs/notas-presentacion.md`.

---

## Decisiones que vale la pena contar

1. **Calificar en el servidor.** El controlador transforma cada quiz con
   `aQuizPublico()` antes de responder. Aunque alguien inspeccione la red, no puede
   leer la respuesta correcta antes de enviar. El frontend no tiene lógica de
   calificación: solo muestra lo que el servidor devuelve.
2. **La IA es una dependencia, no la verdad.** `generarConModelo()` exige un JSON con
   3–8 preguntas, 4 opciones únicas, un índice válido y una explicación. Si el modelo
   devuelve texto libre, JSON roto, un 502 o tarda demasiado, el generador local
   responde igual. La demo nunca se queda en blanco.
3. **Dos persistencia, un contrato.** `RepositorioRepaso` define las operaciones;
   `RepositorioMemoria` y `RepositorioMongo` lo implementan. El servicio no sabe cuál
   está detrás. Es la separación de capas del curso aplicada a una app nueva.
4. **Modo local honesto.** `/api/salud` y la cabecera muestran qué generador está
   activo. Si no hay clave, se dice `local`; no se finge IA.
5. **Lenguaje visual USFQ.** La interfaz toma la paleta rojo `#E11B22` y carbón
   `#1E1E1E`, la tipografía Lato + Zalando Sans Expanded y los botones tipo píldora
   del sitio de la universidad. Es un homenaje visual para el curso: no usa logos ni
   activos de la USFQ.

---

## Alcance y siguientes pasos

Es un prototipo académico, no un producto:

- No hay autenticación: cualquiera con un id puede abrir un quiz.
- Los apuntes se guardan junto al quiz y hoy no se muestran en la interfaz.
- El generador local usa completar-oraciones; el modelo produce preguntas más ricas.
- Siguiente paso natural: cuentas de usuario, repetición espaciada y un panel de
  temas débiles.

---

## Contexto académico

- Asignación: **Code & Tell**, `semana15-clase1.pdf` — presentación individual de
  5–8 minutos, 10 puntos, entrega en D2L el 9 de diciembre.
- Tema elegido: IA dentro de una app MERN.
- Tecnologías del curso integradas: React, TypeScript, Node, Express, MongoDB
  (opcional) y pruebas de API.
