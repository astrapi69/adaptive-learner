# Crear lecciones con una IA

Una IA de chat puede escribir una lección por ti, pero solo si conoce el formato de lección. La mayoría de las IA de chat solo pueden leer direcciones web públicas, así que una ruta de archivo dentro de este repositorio no les sirve. Esta página enumera las direcciones públicas que debes entregarle, un prompt que puedes copiar y cómo comprobar el resultado antes de usarlo.

---

## Qué enlaces públicos darle a la IA

Pega estas direcciones en el chat:

- **Guía del formato** (resumen campo por campo del archivo de lección): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (la definición legible por máquina, autoridad final sobre nombres de campos y tipos): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Lección de ejemplo** (una lección pequeña y válida para copiar la forma): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Si la IA no puede abrir enlaces, pega en su lugar el contenido de los tres archivos en el chat.

## Prompt de generación

Copia el prompt, sustituye las palabras entre corchetes y envíalo:

```text
Escribes una lección para la app de aprendizaje Adaptive Learner.
Primero lee estos tres archivos públicos y síguelos exactamente:
1. Guía del formato: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Lección de ejemplo: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Tarea: escribe una lección sobre [TEMA] para estudiantes que hablan [IDIOMA DE LAS EXPLICACIONES]. Nivel: [NIVEL]. Dominio: [language, o el área temática]. En una lección de idiomas, el idioma que se aprende es [IDIOMA META].

Reglas:
- Responde solo con un archivo JSON, en un único bloque de código, sin texto alrededor.
- El archivo debe ser válido según el JSON Schema. No uses ninguna clave que el esquema no defina.
- Los campos obligatorios de primer nivel son `id`, `title` y `steps`. Añade `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` y `cards` como describe la guía del formato.
- Todos los ids son slugs cortos en kebab-case, únicos dentro de su tipo. El `id` de la lección coincide con el nombre del archivo sin `.json`.
- Al menos un paso de teoría con un `body` en Markdown y al menos cinco ejercicios de al menos dos tipos distintos.
- Cada entrada de `card_ids` nombra una tarjeta que existe en `cards`.
- `free_text` tiene al menos dos respuestas aceptadas, `matching` al menos tres pares, `multiple_choice` al menos dos opciones con exactamente una correcta.
- No añadas campos `stable_id` ni una clave `$schema`.
- Escribe caracteres reales (ä, é, ñ, ß), nunca sustitutos ASCII.
- En una lección de idiomas, el idioma que se aprende y el idioma de las explicaciones deben ser distintos.
- Indica solo hechos de los que estés seguro. Si dudas, omite el elemento.
```

## Comprobar el resultado antes de usarlo

- Lee la lección tú mismo. Una IA puede inventar datos o aceptar solo una de varias respuestas correctas; el contenido es responsabilidad tuya.
- La app comprueba el formato cuando importas la lección (véase abajo). Antes de publicar lecciones como set, copia además la [plantilla de contenido](https://github.com/astrapi69/adaptive-learner-content-template), pon el archivo en un set y ejecuta `make validate` (estructura y esquema) y `make lint` (las reglas del motor y los mínimos de calidad). Ambos se describen en su [guía de inicio](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md). <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Opcionalmente, deja que una segunda IA revise la lección con el [prompt de revisión](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) de la plantilla; comprueba contenido y redacción, no solo la estructura.

## Usar la lección en la app

1. Copia la respuesta completa de la IA. El texto antes y después del bloque de código no molesta.
2. En la app, abre **Importar** (`/import`), haz clic en **Importar lección** y luego en **Pegar desde el portapapeles**. Si el navegador no lo permite, toca el campo, pega ahí el texto y haz clic en **Comprobar**. También puedes elegir un archivo `.json` o `.txt` guardado.
3. La app comprueba el texto con el formato de lección antes de guardar nada. Si encaja, una vista previa muestra el título, el idioma y el número de ejercicios; haz clic en **Importar**. Después, **Abrir la lección** la inicia. También está en la misma página bajo **Mis lecciones**, lista para jugarla y para editarla en el creador de lecciones.

Si el texto no encaja con el formato, la app muestra **No se puede importar** con una descripción técnica del primer problema que encontró, por ejemplo un campo que falta o un ejercicio que nombra una tarjeta que la lección no tiene. Si falta el final de la respuesta, dice que la respuesta está incompleta. Haz clic en **Copiar el mensaje para la IA**, pega el mensaje en el chat y pon la respuesta corregida en el mismo campo. Si ya importaste una lección con ese título, la app pregunta si quieres **Sobrescribir** o **Importar como copia**.

Si la respuesta contiene varias lecciones, la app las importa juntas como un set. En **Mis lecciones** puedes combinar varias de tus lecciones en un set, véase [Mis lecciones](../user-guide/my-lessons.md). Para ofrecer lecciones a otros como set para descargar, ponlas en tu propio repositorio de contenido, véase [Varios repositorios de contenido](../features/content-repos.md).

## Páginas relacionadas

- [Importar lecciones](importing.md) - el camino de la IA a la app paso a paso, con un ejemplo completo
- [Mis lecciones](../user-guide/my-lessons.md) - importar, jugar, editar y combinar tus propias lecciones
- [Crear lecciones - visión general](overview.md)
- [Crear contenido de lecciones (desarrolladores)](../developer/authoring-content.md) - detalles del esquema, assets, tarjetas de código/fórmula
- [Varios repositorios de contenido](../features/content-repos.md) - conectar un repo propio
