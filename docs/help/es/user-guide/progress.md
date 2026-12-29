# Progreso

La página de Progreso es la vista detallada de tus datos de
aprendizaje, dividida en tres pestañas:

- **Resumen** - tus sesiones con la IA: gráficos y el historial de
  sesiones.
- **Estadísticas** - tus lecciones y repasos: tiempo, precisión, puntos
  débiles.
- **Mis rutas** - tus currículos, consulta [Currículo](curriculum.md).

## Resumen: tus sesiones

Esta pestaña muestra las sesiones de aprendizaje con la IA, no las
lecciones. Mientras no hayas terminado ninguna sesión, sus secciones
están vacías.

1. **Comprensión y estrés a lo largo del tiempo** - un gráfico de líneas
   con las dos calificaciones que das al final de cada sesión.
2. **Distribución de métodos** - un gráfico de barras con el número de
   sesiones por método.
3. **Análisis de evaluación IA por paso** - consulta la sección
   siguiente.
4. **Historial de sesiones** - una fila por sesión terminada, la más
   reciente primero: fecha, método, comprensión, estrés y duración. La
   nota de tu sesión está debajo de la fila, con el formato con el que la
   escribiste.

Debajo, **Materiales de estudio (listos para NotebookLM)** crea
preguntas de estudio y una guía de estudio a partir de tus sesiones y
las empaqueta para NotebookLM.

### Análisis de evaluación IA por paso

Durante una sesión, la IA valora después de tus respuestas si estás listo
para el siguiente paso. Esta sección lo resume:

- **Confianza IA media** - qué segura estaba la IA de su valoración.
- **Veces que la IA dijo 'aún no'** - con qué frecuencia te quedaste en
  el mismo paso. Es normal cuando el material es denso.
- **Avances de paso** - con qué frecuencia seguiste adelante.
- **Retrocesos** - con qué frecuencia la IA te llevó un paso atrás. Solo
  se muestra si ha ocurrido.
- **Más tiempo en** - el paso en el que pasaste más tiempo. Mucho tiempo
  en el paso 3 (Error) puede significar que el material tiene muchas
  trampas; mucho tiempo en el paso 1 (Entrada), que lees despacio un
  material denso.

## Estadísticas: tus lecciones y repasos

Arriba están **Tiempo de aprendizaje**, **Lecciones completadas**,
**Precisión media** y **Racha actual**. Debajo:

- **Recordado en los repasos pendientes** - consulta la sección
  siguiente.
- **Áreas para mejorar** - lo que más fallas, con tu última respuesta.
  **Practicar** abre un repaso de ese set.
- **Actividad (últimos 90 días)** - cuántas lecciones completaste cada
  día.
- **Progreso por par de idiomas** - cuánto has completado de tus sets
  descargados, por par de idiomas y nivel.

### Recordado en los repasos pendientes

Esta tarjeta muestra si todavía sabes algo cuando le toca el repaso:

- **Recordado en los repasos pendientes** - la proporción de respuestas
  pendientes que fueron correctas sin pista, por ejemplo "18 de 24
  respuestas pendientes correctas".
- **Respuestas recordadas por hora de aprendizaje** - las mismas
  respuestas divididas entre el tiempo que has pasado en lecciones y
  repasos. Muestra qué aporta tu tiempo de aprendizaje, no solo cuánto
  tiempo le has dedicado.

Cuenta cada respuesta a un repaso pendiente, también la que sigue a un
error. Hasta que se responda el primer repaso pendiente, la tarjeta
muestra una aproximación a partir de tus respuestas anteriores o indica
que aún no hay ninguna. La nota debajo de la cifra te dice cuál de las dos
estás viendo.

## Exportaciones

Tres tipos de exportación mediante Ajustes > Datos > Copia de
seguridad y exportación > Exportar, todos
idénticos en forma en todos los modos de almacenamiento:

- **Informe de progreso (recorrido completo)** - tu perfil de métodos,
  tus proyectos con sus medias, la distribución de métodos y los cambios
  de método, y las sesiones recientes, como Markdown o PDF.
- **Detalle de la sesión** - la transcripción + calificación +
  evaluaciones de pasos de una sola sesión.
- **Resumen del plan de estudios** - el árbol de temas +
  resúmenes de lecciones para un solo currículo.

Los informes salen en el idioma de tu interfaz, en cualquiera de los
idiomas que ofrece la app.

El PDF abre el diálogo de impresión de tu navegador; elige allí "Guardar
como PDF".

## Recordatorio de privacidad

En el modo Local, la página de Progreso lee de IndexedDB y te
muestra lo que has persistido en este navegador. En el modo
Servidor lee de la base de datos SQLite del backend FastAPI. En
cualquier caso, nada de esto se envía nunca a un servicio externo
de análisis.
