# Importar lecciones

No tienes que construir las lecciones tarjeta por tarjeta. En **Contenido > Importar** traes lecciones terminadas: escritas por una IA de chat, enviadas por otra persona o hechas a partir de una lista de vocabulario. Esta página muestra cada camino con un ejemplo que puedes probar enseguida.

---

## ¿Qué camino te conviene?

| Tienes | Usa | ¿Hace falta una clave de IA? |
|---|---|---|
| Una lección de una IA de chat (ChatGPT, Claude, Gemini ...) | [Importar lección](#ai-lesson) | No |
| Una lista de vocabulario, también de una IA de chat | [Importar tabla](#ai-table) | No |
| Una lección o un conjunto que alguien te envió | [Importar lección](#received-lesson) | No |
| Una conversación con una IA de chat | [Análisis rápido](#conversation) | Sí |
| Un texto más largo, como un capítulo de un libro | [Lección de conocimiento a partir de texto](overview.md#book-mode) | Sí |
| Un código de invitación de tu coach | **Canjear un código de invitación** en la misma página | No |

"Clave de IA" significa una clave guardada en la app. En los tres primeros caminos usas la IA de chat en su propia página web o en su propia app, y la importación en sí funciona sin IA.

**¿No lo tienes claro?** Para vocabulario, elige la tabla: es corta, fácil de comprobar, y la app construye los ejercicios. Elige la lección completa cuando quieras explicaciones y ejercicios a tu gusto.

---

## Ejemplo 1: una lección de una IA de chat {#ai-lesson}

### Paso 1: pregunta a la IA

Copia este prompt en el chat y sustituye las palabras entre corchetes. Pega después debajo la lección de ejemplo, para que la IA vea el formato:

```text
Escribe una lección para la app de aprendizaje Adaptive Learner.
Tema: [PEDIR EN UNA CAFETERÍA]
Hablo: [ESPAÑOL]. Aprendo: [INGLÉS]. Nivel: [A1].

Usa exactamente el formato de la lección de ejemplo de abajo: los mismos nombres de campos, ningún otro.
- 8 tarjetas, un paso de teoría y al menos cinco ejercicios de tipos distintos.
- Cada entrada de card_ids nombra una tarjeta que existe en cards.
- Un ejercicio matching tiene al menos tres pares; un ejercicio free_text, al menos dos respuestas aceptadas.
- Escribe las explicaciones en el idioma que hablo.
- Responde con el JSON completo en un único bloque de código.

Lección de ejemplo:
```

La lección de ejemplo. También puedes importarla tal cual, para probar los pasos:

```json
{
  "id": "en-la-cafeteria",
  "title": "En la cafetería",
  "description": "Pedir una bebida y la cuenta en inglés.",
  "domain": "language",
  "source_language": "es",
  "target_language": "en",
  "estimated_minutes": 8,
  "cards": [
    { "id": "coffee", "front": "the coffee", "back": "el café" },
    { "id": "water", "front": "the water", "back": "el agua" },
    { "id": "bill", "front": "the bill", "back": "la cuenta" },
    { "id": "would-like", "front": "I would like", "back": "quisiera" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Pedir con cortesía",
      "body": "**I would like** significa *quisiera* y es más cortés que *I want* (quiero).\n\n- I would like a coffee. = Quisiera un café.\n- The bill, please. = La cuenta, por favor."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Relaciona las palabras",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Relaciona cada palabra inglesa con su significado.",
        "card_ids": ["coffee", "water", "bill"],
        "pairs": [
          { "left": "the coffee", "right": "el café" },
          { "left": "the water", "right": "el agua" },
          { "left": "the bill", "right": "la cuenta" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Completa el hueco",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Pide la cuenta.",
        "sentence": "The ___, please.",
        "blanks": [{ "accept": ["bill"] }],
        "card_ids": ["bill"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Traduce",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "Traduce: Quisiera un café.",
        "accept": ["I would like a coffee.", "I would like a coffee"],
        "card_ids": ["would-like", "coffee"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Elige",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "¿Qué palabra significa \"el agua\"?",
        "options": [
          { "text": "the water", "correct": true },
          { "text": "the coffee" },
          { "text": "the bill" }
        ],
        "card_ids": ["water"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Forma la frase",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Forma la frase: Quisiera la cuenta.",
        "tiles": ["I", "would", "like", "the", "bill"],
        "card_ids": ["would-like", "bill"]
      }
    }
  ]
}
```

Un prompt más detallado, con enlaces a la descripción completa del formato, está en [Crear lecciones con una IA](ai-authoring.md).

### Paso 2: guarda la respuesta como archivo

1. Haz clic en el botón de copiar del bloque de código en el chat.
2. Pega el texto en un editor de texto sin formato (Bloc de notas, TextEdit en modo de texto sin formato, Kate).
3. El archivo debe empezar con `{` y terminar con `}`. Borra todo lo que haya antes o después, también los tres acentos graves.
4. Guárdalo como `cafe.json`.

### Paso 3: impórtala

1. Abre **Contenido > Importar** y haz clic en **Importar lección**.
2. Elige el archivo. La app lo comprueba antes de guardar nada. Con el ejemplo muestra: `En la cafetería · EN · 1 lecciones · 5 ejercicios`.
3. Haz clic en **Importar**. La lección está ahora en la misma página, en **Mis lecciones**. **Jugar** la inicia, **Editar** la abre en el creador de lecciones.

Lee la lección una vez antes de aprender con ella. Una IA puede cometer errores, y la app solo comprueba el formato, no si el contenido es correcto.

### Cuando la app dice "Archivo no válido"

El mensaje nombra el primer problema, en inglés. Cópialo en el mismo chat y escribe: "La app informa de este error. Corrígelo y responde con el JSON completo."

| El mensaje dice | Significado | Qué hacer |
|---|---|---|
| `invalid JSON`, carácter inesperado justo al principio | Hay texto o un acento grave antes de la `{`. | Borra todo lo que haya antes de la primera `{` y después de la última `}`. |
| `invalid JSON`, texto sin terminar o final inesperado | La respuesta se cortó. | Pide a la IA la lección completa, o una más corta. |
| `exercise references unknown card 'bills'` | Un ejercicio nombra una tarjeta que no está en `cards`. | Dale el mensaje a la IA. |
| Otro nombre de campo o una ruta, como `/steps/1/exercise/...` | En ese lugar falta un campo o es incorrecto. `/steps/1` es el segundo paso; se cuenta desde 0. | Dale el mensaje a la IA. |

Si importas una lección corregida con el mismo título, la app pregunta: **Sobrescribir** sustituye la primera versión, **Importar como copia** conserva las dos. La copia empieza sin progreso de aprendizaje.

---

## Ejemplo 2: una lista de vocabulario de una IA de chat {#ai-table}

Es el camino más rápido y no necesita ningún archivo: la tabla se pega directamente.

### Paso 1: pregunta a la IA

```text
Dame 12 palabras en inglés sobre la cafetería para el nivel A1 como tabla para copiar.
- Primera línea: Anverso;Reverso;Frase de ejemplo
- Una palabra por línea, columnas separadas por punto y coma, ningún otro formato de tabla.
- Anverso: la palabra en inglés, sin artículo. Reverso: el significado en español.
- La frase de ejemplo contiene exactamente la palabra de la primera columna.
- Sin puntos y coma dentro de los textos, sin numeración, sin líneas en blanco.
```

La respuesta tiene entonces este aspecto. Puedes copiar estas líneas para probarlo:

```text
Anverso;Reverso;Frase de ejemplo
coffee;el café;I would like a coffee.
water;el agua;The water is cold.
bill;la cuenta;The bill, please.
table;la mesa;The table is free.
milk;la leche;The milk is for the coffee.
```

### Paso 2: pégala

1. Abre **Contenido > Importar** y haz clic en **Importar tabla**.
2. Pega las líneas en **Pega la tabla**, sin los acentos graves del bloque de código.
3. En **¿Qué hay en las columnas?** la app asigna las columnas ella misma, porque la primera línea las nombra. Compruébalo. Puedes cambiar cada asignación.
4. Debajo pone lo que saldrá de ahí, aquí `Tarjetas: 5 · Lecciones: 1`.
5. Escribe un **Título de la lección**, elige **Idioma aprendido**, **Tu idioma** y **Nivel**, y haz clic en **Importar**.

La app construye los ejercicios a partir de las tarjetas. Las frases de ejemplo se convierten en ejercicios de rellenar huecos y de ordenar palabras.

### Cuando no encaja

- **Todo el texto está en una sola columna.** La IA escribió su tabla con barras verticales (`| coffee | café |`). La app no lee eso. Pide: "La misma tabla otra vez, separada por punto y coma."
- **"Una lección necesita al menos 4 tarjetas."** Pide más palabras o comprueba las columnas.
- **"Filas omitidas"** - en estas filas falta el anverso o el reverso.

Las tablas de Excel, LibreOffice y Google Sheets funcionan igual: selecciona las celdas, copia y pega. Cómo se tratan las imágenes, las palabras repetidas y las listas largas se explica en [Importar una tabla](overview.md#import-table).

---

## Ejemplo 3: una lección que alguien te envió {#received-lesson}

Otra persona que aprende pasa una lección con **Exportar**, **Exportar como conjunto** o **Enviar** (consulta [Mis lecciones](../user-guide/my-lessons.md)). Recibes un archivo `.json`, `.zip` o `.txt`.

1. Guarda el archivo. No descomprimas un `.zip`.
2. Abre **Contenido > Importar**, haz clic en **Importar lección** y elige el archivo.
3. Revisa la vista previa y haz clic en **Importar**.

Si algunas lecciones de un conjunto no encajan con el formato, la app dice cuántas omitió e importa las demás.

---

## Una conversación con una IA de chat {#conversation}

Si ya has aprendido algo en un chat, la app puede convertir la conversación en una lección. Para esto hace falta una clave de IA.

1. Abre **Contenido > Importar**. Pega la conversación en **Análisis rápido** y haz clic en **Analizar**, o sube un chat exportado en **Subir un archivo** y analízalo en la página que se abre.
2. Mira el resultado y haz clic en **Guardar como lección sin conexión**.

Más sobre esto en [Mis lecciones](../user-guide/my-lessons.md).

---

## Páginas relacionadas

- [Crear lecciones con una IA](ai-authoring.md) - el prompt detallado y cómo comprobar el resultado
- [Crear lecciones - visión general](overview.md) - el creador de lecciones y la importación de tablas en detalle
- [Mis lecciones](../user-guide/my-lessons.md) - jugar, editar, combinar, enviar y exportar
