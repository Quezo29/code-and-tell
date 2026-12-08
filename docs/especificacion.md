# Especificación · Repaso.

Este documento se escribió **antes** del código y se mantuvo como contrato. Cada
criterio de aceptación está ligado a una o más pruebas en
`server/src/__tests__/repaso.test.ts`. Ese es el punto del enfoque
Spec-Driven Development que se presenta en el Code & Tell: primero el criterio
verificable, después la implementación.

## Problema

Estudiar leyendo apuntes es pasivo. Escribir preguntas a mano toma tiempo. Repaso.
convierte un texto de clase en un quiz corto y califica el intento, sin exponer las
respuestas al navegador.

## Usuario

Un estudiante que tiene apuntes en texto y quiere practicar antes de un examen.

## Historias de usuario

1. **US-01** — Como estudiante, quiero pegar mis apuntes y elegir cuántas preguntas
   quiero, para practicar sin escribir un quiz a mano.
2. **US-02** — Como estudiante, quiero responder las preguntas y recibir un puntaje
   con explicaciones, para saber qué ideas no entendí.
3. **US-03** — Como estudiante, quiero volver a un quiz anterior y ver mi mejor
   puntaje, para medir si mejoré.
4. **US-04** — Como encargado de la demo, quiero que la app funcione sin clave de IA
   ni base de datos, para presentar en cualquier equipo.

## Fuera de alcance

- Autenticación y cuentas.
- Edición de preguntas generadas.
- Subida de archivos PDF.
- Notificaciones o repaso espaciado.
- Panel de temas débiles.

---

## CA-01 · Generar un quiz

**Dado** un tema de 2–80 caracteres y apuntes de 40–4000 caracteres,
**cuando** envío `POST /api/quizzes` con una cantidad válida (3, 5 u 8),
**entonces** recibo `201` con un quiz cuyo arreglo `preguntas` tiene exactamente esa
cantidad, cada una con 4 opciones, `fuente` declarada y `mejorPuntaje` en `null`.

**Y** la respuesta serializada **no contiene** `indiceCorrecto` ni `explicacion`.

*Pruebas:* «responde 201, crea las preguntas y no filtra las respuestas»,
«registra cada petición con un requestId».

## CA-02 · Validar la entrada

**Dado** un cuerpo incompleto o inválido,
**cuando** llamo a la API,
**entonces** recibo `400` con un mensaje en español y un `requestId`.

Casos cubiertos:

- Apuntes de menos de 40 caracteres.
- Cantidad distinta de 3, 5 u 8.
- JSON mal formado.
- Apuntes válidos pero sin suficientes oraciones para 3 preguntas: `422`.

*Pruebas:* las cuatro pruebas de `CA-02 · validar la entrada`.

## CA-03 · Calificar en el servidor

**Dado** un quiz existente y un arreglo de respuestas con un índice 0–3 por pregunta,
**cuando** envío `POST /api/quizzes/:id/intentos`,
**entonces** el servidor:

1. compara cada respuesta con `indiceCorrecto` guardado;
2. calcula `puntaje = round(correctas / total × 100)`;
3. guarda el intento;
4. actualiza `mejorPuntaje` solo si el nuevo puntaje es mayor;
5. devuelve la retroalimentación con la respuesta correcta y la explicación.

**Y** si el intento posterior es peor, `mejorPuntaje` no baja.

**Y** si faltan respuestas o algún índice está fuera de 0–3, recibo `400`.

*Pruebas:* las tres pruebas de `CA-03 · calificar en el servidor`.

## CA-04 · Recursos inexistentes

**Dado** un id que no existe,
**cuando** consulto el quiz o envío un intento,
**entonces** recibo `404` con un mensaje claro, no un `500`.

*Pruebas:* «responde 404 al consultar o responder un quiz que no existe».

## CA-05 · El modelo es una dependencia no confiable

**Dado** un generador configurado con un modelo,
**cuando** el modelo responde con el contrato JSON esperado,
**entonces** el quiz se marca con `fuente: "modelo"`.

**Pero cuando** el modelo responde un error HTTP, texto que no es JSON o un JSON que
no cumple el contrato (menos de 3 preguntas válidas, opciones repetidas, índice fuera
de rango),
**entonces** la app no falla: usa el generador local, registra un aviso y responde
con `fuente: "local"`.

*Pruebas:* las tres pruebas de `CA-05 · generador con modelo y respaldo local`.

---

## Contrato de datos

```ts
// Lo que el navegador puede ver
QuizPublico = {
  id: string;
  tema: string;
  cantidad: number;
  preguntas: { id: string; enunciado: string; opciones: string[] }[];
  fuente: "modelo" | "local";
  creadoEn: string;       // ISO 8601
  mejorPuntaje: number | null;
}

// Lo que solo existe en el servidor
PreguntaInterna = PreguntaPublica & {
  indiceCorrecto: number; // 0–3
  explicacion: string;
}
```

## Requisitos no funcionales

- **Reproducible:** arranca sin `.env`, sin MongoDB y sin clave de IA.
- **Trazable:** toda petición recibe `X-Request-Id`; los errores lo incluyen.
- **Seguro por diseño:** la solución no viaja al cliente antes de calificar.
- **Tolerante a fallos:** timeout de 20 s y fallback local ante cualquier error del
  modelo.
- **Verificable:** `npm test` corre 13 pruebas sin servicios externos.

## Definición de terminado

- [x] Los cinco criterios tienen pruebas que pasan.
- [x] La app compila (`npm run build`) y se sirve completa desde Express.
- [x] El flujo principal se probó por HTTP (salud → crear → responder).
- [x] README con arranque, configuración y API.
- [x] Guion de presentación de 5–8 minutos.
