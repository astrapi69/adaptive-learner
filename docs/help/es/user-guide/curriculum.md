# Currículo

La página del Currículo es tu material de aprendizaje
estructurado: el «libro» frente al cual ocurren tus sesiones. Es
una capa opcional pero potente sobre las sesiones de IA de libre
flujo.

## Qué es un currículo

Un currículo es un árbol de **temas** más una lista plana de
**lecciones**, todo perteneciente a un aprendiz. Puedes tener
varios currículos en paralelo («Gramática española»,
«Spring Boot para desarrolladores Java», «Fundamentos de guitarra
solista»).

- Los **temas** forman un árbol: capítulos y subcapítulos. Cada
  tema tiene un título, una descripción opcional y una referencia
  al padre. El botón «Añadir subtema» crea un hijo.
- Las **lecciones** son planas bajo el currículo. Cada una
  tiene un título y un cuerpo de contenido de texto enriquecido.
  Úsalas para material escrito: notas, resúmenes, hojas de
  ejercicios.

## Crear un currículo

Escribe un título y pulsa **Crear currículo**. Después puedes añadir
una descripción con **Añadir descripción**. Si tienes varios
currículos, elige uno en **Currículo activo**.

## El árbol de temas

La primera tarjeta muestra el árbol de temas. Haz clic en el triángulo
junto a un tema para abrir o cerrar sus subtemas.

- **Añadir tema raíz** añade un tema en el nivel superior.
- **+** en un tema le añade un subtema.
- El lápiz cambia el nombre de un tema.
- **Eliminar** (la ✕ de un tema) quita solo este tema. Sus subtemas se
  conservan y pasan a ser temas del nivel superior.

El árbol es solo metadatos; los temas no tienen contenido propio.
El contenido vive en las lecciones.

## Lecciones

Debajo del árbol está la lista de lecciones. Cada lección muestra su
título y su contenido; el lápiz abre el editor.

El editor de lecciones es **texto enriquecido TipTap**:
negrita / cursiva / subrayado / tachado, encabezados
(H1-H3), listas con viñetas + ordenadas + de tareas, cita en
bloque, código en línea, bloques de código con valla con resaltado
de sintaxis `lowlight` en 11 lenguajes (bash / css / html / java
/ javascript / json / markdown / python / sql / typescript / yaml),
enlaces, alineación de texto, resaltado, deshacer / rehacer,
contador de caracteres. La barra de herramientas es compatible con
el móvil con desplazamiento horizontal y objetivos táctiles de 40px.

Las descripciones del currículo, las notas de sesión y el
contenido de las lecciones usan el mismo editor. Las exportaciones
a Markdown / PDF pasan por `renderStoredContent`, que recorre el
árbol de documentos TipTap y emite Markdown GFM; el contenido de
texto plano heredado pasa sin cambios.

## Cómo los currículos se conectan con las sesiones

Tras el análisis de un chat importado, **Crear currículo** crea un
currículo con un tema por cada sugerencia. Las lecciones las añades
tú.

La IA de sesión no extrae (todavía) automáticamente el contenido
de lecciones individuales al prompt del sistema: eso es una
retención deliberada hasta que la forma de la integración
currículum-IA se consolide.

## Comportamiento por modo de almacenamiento

Tanto ApiStorage como DexieStorage implementan el CRUD del currículo. En el modo Local los datos viven en IndexedDB y
sobreviven a las recargas del navegador mientras no borres los
datos del sitio. En el modo Servidor los datos viven en la base de
datos SQLite del backend FastAPI.

[Cómo funcionan los modos de almacenamiento](settings.md#modo-de-almacenamiento)
