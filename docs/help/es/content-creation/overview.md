# Crear lecciones - Visión general

Adaptive Learner vive de los contenidos. Puedes construir tus
propias lecciones, directamente en la app o como archivo en el
formato del repo de contenido, y compartirlas con la comunidad.
Esta página ofrece la visión general; los detalles completos del
formato están en las fuentes enlazadas.

---

## Dos formas de crear lecciones

### 1. En la app: el creador de lecciones

El **creador de lecciones** en `/create-lesson` es un asistente de
4 pasos (Metadatos → Editor de tarjetas → Editor de ejercicios
→ Guardar/Compartir) y **no necesita una clave de IA**:

- Ordenar tarjetas mediante arrastrar y soltar o **importarlas
  desde CSV**; las tarjetas pueden llevar una **imagen subida**.
- El paso de metadatos ofrece un selector de **dominio de
  conocimiento** (p. ej. idioma, programación, psicología,
  adiestramiento canino, educación vial).
- **Generar ejercicios automáticamente** a partir de las tarjetas
  o **editarlos por completo tú mismo** en el paso 3: todos los
  tipos de ejercicio principales se pueden crear, cambiar y añadir
  manualmente - incluida la **opción múltiple** nativa con un
  conmutador destacado de **selección única/múltiple**.
- Mientras editas un ejercicio, a su lado aparece una **Vista
  previa**: el ejercicio tal como lo ven los alumnos, y puedes
  probarlo. En pantallas estrechas, como el móvil, cambias entre ambos
  con **Editor** y **Vista previa**. La vista previa no guarda nada y
  no da XP.
- El **dictado** (dictado de audio) está disponible directamente
  en el selector de tipos de ejercicio; sube el clip de audio como
  archivo (incrustado en la lección) o indica una ruta de asset.
  La lección se marca automáticamente como dependiente de
  extensiones.
- El **asistente de autoría de extensiones** crea con ayuda de la
  IA diez de los doce tipos de ejercicio de extensión (categorización,
  corrección de errores, comprensión lectora, cuestionario
  calificado, dictado, descripción de imagen, hablar y grabar,
  ordenar, Parsons, zonas). Para la comprensión lectora, la IA puede
  proponer un texto: **Sugerir un texto con IA**.
- **Plantillas** (En blanco / Vocabulario / Gramática / Conversación)
  y **autoguardado de borradores**.
- **Vista previa** en el visor real de lecciones antes de guardar.
- **Guardar localmente** o **Guardar y compartir**. Guardar localmente
  solo requiere una lección válida (título, par de idiomas válido, al
  menos 4 tarjetas en una lección de tarjetas nueva, estructura
  válida); basta con un ejercicio, y la lección se puede jugar al
  momento. Guardar y compartir guarda y abre el asistente para
  compartir. Para ello la lección debe cumplir además los mínimos del
  motor de contenido, por ejemplo suficientes ejercicios y tipos de
  ejercicio y suficientes respuestas o parejas en cada ejercicio. El
  paso **"Revisar y guardar"** los enumera con las cifras actuales en
  **"Necesario para compartir"**.

Hay puntos de entrada en el explorador de contenido y en el
Panel.

#### Crear un texto con huecos con banco de palabras {#word-bank-exercise}

En un texto con huecos con **banco de palabras**, los alumnos colocan
palabras ya escritas en los huecos de una frase en lugar de escribirlas
([así se ve el ejercicio en la lección](../user-guide/lessons.md#word-bank)).
Va bien para patrones de frase, por ejemplo la forma del verbo y la
preposición. Los pasos crean este ejemplo:

| Parte | Ejemplo |
|---|---|
| Frase | `Nosotros ___ el sábado ___ cine.` |
| Respuestas correctas | Hueco 1 `vamos`, hueco 2 `al` |
| Respuestas incorrectas | `va`, `a la` |

1. **Empezar una lección:** abre **Contenido > Crear**. Escribe un título
   en el paso 1, añade al menos 4 tarjetas de vocabulario en el paso 2 y
   avanza cada vez con **Siguiente**.
2. **Añadir el ejercicio:** en el paso 3, toca **Añadir ejercicio** y
   después **Cloze** (texto con huecos).
3. **Tarea y frase:** en **Pregunta / enunciado** escribe qué hay que
   hacer, por ejemplo `Coloca las palabras adecuadas.` En el campo
   **Frase** va la frase entera. Donde deba faltar una palabra, escribe
   tres guiones bajos: `Nosotros ___ el sábado ___ cine.`
4. **Respuestas correctas:** aparece un campo para cada hueco. Escribe
   `vamos` en **Hueco 1** y toca **Añadir**; después, `al` en **Hueco 2**
   y de nuevo **Añadir**.
5. **Elegir el banco de palabras:** en **¿Cómo se responde?**, toca
   **Banco de palabras**.
6. **Respuestas incorrectas:** debajo, añade las palabras que no encajan:
   `va` y `a la`.
7. **Probar y guardar:** en la **Vista previa** ya puedes resolver el
   ejercicio. Toca después **Guardar** y **Siguiente**. En el último paso
   guardas la lección entera; **Reproducir lección** la inicia al momento.

Conviene saber:

- **Qué contiene el banco de palabras:** la primera respuesta correcta de
  cada hueco y todas las respuestas incorrectas, mezcladas. Si dos huecos
  tienen la misma primera respuesta, la palabra aparece dos veces.
- **Las respuestas incorrectas son opcionales.** Sin ellas solo queda
  encontrar el orden de las palabras, y el ejercicio resulta fácil.
- **Ninguna palabra puede ser las dos cosas.** Si una respuesta incorrecta
  figura también como correcta en un hueco, el editor lo indica y
  **Guardar** queda desactivado.
- **Dos palabras que pueden intercambiarse:** en
  `Me gustan las ___ y las ___.` escribe las dos palabras en ambos huecos,
  pero cada vez una distinta en primer lugar: en el hueco 1, `manzanas` y
  después `peras`; en el hueco 2, `peras` y después `manzanas`. Así las
  dos están en el banco de palabras y los dos órdenes son correctos.
- **Cambiar un texto con huecos existente:** ábrelo en el paso 3 con el
  lápiz (**Editar ejercicio**) y elige **Banco de palabras**. Los que se
  generan automáticamente empiezan con **Escribir**.

Si escribes las lecciones como archivo, el banco de palabras es allí
`cloze_mode: "tiles"`; consulta
[Crear contenido de lecciones (desarrolladores)](../developer/authoring-content.md).

#### Importar una tabla {#import-table}

Si ya tienes tu vocabulario en Excel, LibreOffice o Google Sheets, no
necesitas el asistente: **Contenido > Importar > Importar tabla**
convierte una tabla pegada o un archivo CSV/TSV directamente en
lecciones terminadas en **Mis lecciones**, sin clave de IA.

- Una tarjeta por fila. Las columnas pueden ir en cualquier orden:
  **Anverso, Reverso, Frase de ejemplo, Imagen, Notas**. Si la primera
  fila lleva estos nombres, la app las asigna sola; puedes cambiar cada
  asignación.
- Las **frases de ejemplo** dan lugar a ejercicios de rellenar huecos y
  de ordenar palabras cuando la palabra aprendida aparece en la frase;
  las **imágenes**, a ejercicios de elegir la imagen.
- La columna de imagen contiene **nombres de archivo** (`casa.png`). Los
  archivos de imagen los eliges en el mismo diálogo; las direcciones web
  no se cargan.
- Las filas con el mismo anverso se convierten en **una sola tarjeta**
  que acepta todas sus traducciones.
- Una tabla necesita al menos 4 tarjetas. Las tablas largas se reparten
  en varias lecciones de 10 tarjetas como máximo.

#### Importar un mazo de Anki {#import-anki}

Si ya estudias con Anki, puedes traer un mazo: **Contenido > Importar >
Importar mazo de Anki** convierte un paquete de mazo (`.apkg`)
directamente en lecciones terminadas en **Mis lecciones**, sin clave de
IA.

- En Anki, exporta el mazo como archivo `.apkg` con la opción
  **«Compatibilidad con versiones anteriores de Anki»** activada, y con
  sus archivos multimedia si las tarjetas tienen imágenes. El formato
  de paquete actual de Anki todavía no se puede leer; el diálogo lo
  indica y nombra esta opción.
- **Anverso y reverso** son los campos que muestra la primera tarjeta
  de cada tipo de nota. Los demás campos pasan a ser la frase de
  ejemplo o las notas.
- De las **notas de huecos** (`{{c1::Madrid}}`) se obtiene una tarjeta
  por hueco, en lecciones propias con ejercicios de rellenar huecos.
- Las **imágenes** (JPEG, PNG, WebP) se convierten en imágenes de
  tarjeta. El **audio** no se importa.
- Las notas con el mismo anverso se convierten en **una sola tarjeta**
  que acepta todas sus traducciones. Las notas con un lado vacío o un
  texto demasiado largo, y las notas de huecos cuyo hueco no se puede
  preguntar (por ejemplo, la oclusión de imagen), se omiten; el diálogo
  indica cuántas.
- Un mazo necesita al menos 4 tarjetas, y el archivo puede tener hasta
  50 MB. Los mazos largos se reparten en varias lecciones de 10
  tarjetas como máximo.
- El conjunto lleva la marca **de Anki** en Mis lecciones y no se puede
  compartir con la comunidad: un mazo suele ser obra de otra persona.

#### Lección de conocimiento a partir de texto (modo libro) {#book-mode}

La quinta tarjeta de plantilla, **"Lección de conocimiento a
partir de texto"**, inicia un flujo propio de 3 pasos (Metadatos →
Texto del libro → Revisión): pega una sección (p. ej. un capítulo)
de tu libro de texto - la IA la reformula **con sus propias
palabras** como pasos de teoría (nunca como copia) y genera
ejercicios a juego que enlazan con su paso de teoría.
Opcionalmente se pueden adjuntar datos del libro (título, autor,
URL, ISBN/ASIN); se conservan cuando editas la lección más
adelante.

En lugar de pegar texto también puedes **subir un archivo de
libro** (EPUB, DOCX, TXT o Markdown, hasta 20 MiB). El archivo se
procesa por completo **en el navegador** - no se sube nada - y los
capítulos detectados aparecen como una **lista con casillas de
verificación**. Las secciones que parecen preliminares o finales
(prólogo, glosario, índice, …) quedan **desmarcadas por defecto**
mediante una heurística, pero siguen visibles y seleccionables:

- **Una sección seleccionada** - se inserta en el campo de texto
  (con vista previa; si el campo no está vacío, se pregunta
  primero).
- **Varias secciones seleccionadas** - la **generación por lotes**
  crea **una lección por sección** y las guarda juntas como un
  conjunto de varias lecciones.

Al **editar** un conjunto de varias lecciones, un **selector de
lecciones** pregunta qué lección abrir; las lecciones de texto de
libro abren directamente el editor de ejercicios.

A diferencia de la vía basada en tarjetas, este modo requiere una
**clave de IA configurada**. Pega solo textos sobre los que tengas
derechos o que estén destinados al uso personal.

### 2. Como archivo: el formato del repo de contenido

Una lección es un archivo JSON dentro de un **conjunto de
contenido**. Los conjuntos residen en repos públicos de GitHub y
siguen un árbol de directorios fijo
(`sets/{idioma-origen}/{idioma-destino-nivel}/`). Las guías de
referencia están en el repositorio de contenido:

- **Primeros pasos:**
  [`docs/GETTING-STARTED.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/GETTING-STARTED.md)
- **Formato de lección:**
  [`docs/LESSON-FORMAT.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/LESSON-FORMAT.md)

Un **kit de inicio** listo para examinar y copiar es
[`astrapi69/adaptive-learner-content-test`](https://github.com/astrapi69/adaptive-learner-content-test).

---

## Roles de palabra: mejores ejercicios de huecos

Al editar una tarjeta puedes marcar palabras concretas del anverso con su
función gramatical: artículo, sustantivo, verbo, adjetivo, preposición,
marca de género o marca de tiempo.

La ventaja se nota en los ejercicios. Sin marcas, un texto con huecos
elige el hueco por posición; con ellas, elige una palabra cuyo rol encaja
con el error y toma los distractores de ese mismo rol. Un hueco cualquiera
se convierte en uno que practica lo que de verdad salió mal.

Se aplican dos reglas:

- La palabra debe aparecer en el anverso **exactamente** así, con las
  mismas mayúsculas y minúsculas. De lo contrario, el ejercicio no la
  encontraría después y la marca no tendría efecto, por eso el editor
  rechaza esa entrada.
- Una tarjeta lleva como máximo diez roles.

**Sugerir roles** rellena la lista por ti, pero solo con artículos y
preposiciones. Esas clases de palabras son contables, así que una
coincidencia es una consulta y no una suposición. Los sustantivos, verbos
y adjetivos no se sugieren a propósito: un rol mal asignado sería peor que
ninguno, porque el ejercicio tomaría entonces sus distractores de la clase
de palabra equivocada. Esos los añades tú, y cada sugerencia se puede
cambiar o quitar.

---

## Compartir mediante pull request

Compartir una lección genera un **pull request** real (fork →
commit → PR). La app propone automáticamente la ruta correcta y un
nombre de archivo numerado, y detecta duplicados/variantes. La
**pipeline de validación** del repo de contenido comprueba cada
lección enviada en cada PR (esquema, par de idiomas, mínimos de
calidad), de modo que solo entren al catálogo contenidos
correctos. Opcionalmente hay una revisión de contenido asistida
por IA; nunca bloquea el compartir.

---

## Páginas relacionadas

- [Importar lecciones](importing.md) - cada camino de importación con ejemplos:
  lección de una IA, tabla de vocabulario, lección recibida
- [Crear lecciones con una IA](ai-authoring.md) - enlaces públicos y un prompt para instruir a una IA de chat
- [Crear contenido de lecciones (desarrolladores)](../developer/authoring-content.md) - detalles del esquema, assets, tarjetas de código/fórmula
- [Recomendaciones de libros](books.md) - mantener `books.yaml`
- [Varios repositorios de contenido](../features/content-repos.md) - conectar un repo propio
