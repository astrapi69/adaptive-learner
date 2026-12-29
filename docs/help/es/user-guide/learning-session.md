# Una sesión de aprendizaje

Una sesión es una conversación enfocada con la IA a través del
ciclo de aprendizaje de siete pasos. Las sesiones son cortas:
entre 15 y 45 minutos es lo habitual. El botón «Empezar una nueva
sesión» del Panel crea una nueva; la aplicación elige el método
de aprendizaje (tu dominante según la evaluación) y el paso inicial
del ciclo (normalmente 1 = Entrada).

Una *sesión* no es lo mismo que una *lección*: una sesión es esta
conversación con la IA a través del ciclo de siete pasos, mientras que
una lección es una serie de 8-12 ejercicios de un conjunto de contenido
descargado, que se juega en su propio visor sin chat con la IA. Consulta
[Lecciones y repasos](lessons.md).

## Los siete pasos

| # | Paso | Lo que ocurre |
|---|------|---------------|
| 1 | Entrada | La IA presenta material nuevo al estilo del método activo |
| 2 | Intento | Aplicas lo que acabas de aprender; la IA plantea una tarea |
| 3 | Error | Aparece un error; la IA lo marca con precisión |
| 4 | Retroalimentación | La IA explica la corrección en profundidad |
| 5 | Adaptación | Ajustas tu enfoque; la IA puede reformular |
| 6 | Repetición | Una tarea nueva que ejercita el mismo concepto |
| 7 | Integración | La IA conecta el material de hoy con el contexto más amplio |

El ciclo es un *marco*, no una cinta transportadora. Los pasos
pueden repetirse, saltar hacia adelante o incluso retroceder cuando
tu último turno muestra confusión. La IA juzga por turno y la barra
de progreso de la aplicación se actualiza en consecuencia.

[El ciclo en detalle](../concept/seven-steps.md)

## Cómo te guía la IA

Cada mensaje que envías activa hasta tres llamadas a la IA:

1. **La respuesta de aprendizaje** - transmitida token a token
   mediante SSE. Ves el cursor en línea (▍) mientras el asistente
   piensa; los tokens aterrizan en la burbuja a medida que llegan
   (sin marcador de «Pensando...»). El prompt del sistema se
   compone a partir de una matriz de 42 celdas (6 métodos × 7
   pasos), por lo que una Entrada deductiva se siente muy diferente
   a una Repetición contextual.
2. **El evaluador de pasos** - una segunda llamada a la IA lee el
   intercambio y decide si estás listo para avanzar. Emite
   `advance`, `confidence`, `reason`, `suggested_step`. La
   aplicación aplica la sugerencia cuando la confianza ≥ 0,7.
3. **El evaluador de transición de tema** (solo en el paso 7) -
   una tercera llamada a la IA decide si el tema ha sido integrado.
   Si es así Y `continue_recommended`, un nuevo ciclo comienza
   automáticamente con un subtema nuevo (auto-bucle, máximo 5
   ciclos por sesión).
   Solo en la aplicación de escritorio: en la versión del navegador la sesión se queda en el paso 7.

Cuando avanzas, un breve mensaje dice «Avanzando a: ...», y el motivo
de la IA aparece debajo del nombre del paso, arriba. En la aplicación
de escritorio, un ciclo nuevo empieza con un mensaje de la IA que
comienza con «Cycle N».

**Voz activada / desactivada** - un botón de TTS (▶) junto a cada
respuesta de la IA la lee en voz alta; un botón de micrófono (🎤)
en la entrada te permite dictar; las transcripciones provisionales
rellenan el área de texto para que puedas revisar antes de enviar.
Ambas son de la Web Speech API; actívalas en Ajustes > Aprendizaje >
Lectura en voz alta y dictado.

## Indicador de progreso del ciclo

En la parte superior de la página de Sesión hay una tira con siete
pasos. El paso actual está resaltado con el color de acento de tu
tema visual; los pasos pasados están teñidos más tenuemente; los
futuros no tienen relleno. Cuando el evaluador te mueve
hacia adelante (¡o hacia atrás!), la tira se anima para hacer
visible la transición.

En móvil (≤768px) la tira se convierte en una única fila
horizontal de pequeños pasos para ahorrar espacio vertical.

## Recomendaciones de cambio de método

A veces el método activo sencillamente no funciona. Después de
tres sesiones en las que tu calificación de «comprensión» no crece
y tu calificación de «estrés» se mantiene alta, la aplicación
muestra el banner **«Se recomienda cambiar de método»** con otro
método. **Cambiar método** registra el nuevo método para la sesión
actual; **Mantener el método actual** cierra el banner.

Una sesión nueva vuelve a empezar con el método más fuerte de tu
perfil de aprendizaje. Para cambiarlo de forma permanente, rehaz el
perfil de aprendizaje en **Ajustes > Aprendizaje**. El banner puede
volver si el patrón continúa.

Ambos modos de almacenamiento (Servidor + Local) admiten
recomendaciones de cambio de método.

## Calificación + finalización de una sesión

La página de Sesión tiene un botón «Terminar sesión». Antes de
que se cierre rellenas una breve calificación: comprensión, estrés
y adecuación del método en una escala 1-5, más una **nota de texto
enriquecido** opcional (TipTap: negrita, cursiva, listas, bloques
de código con resaltado de sintaxis, enlaces). La nota es tuya: la
IA no la lee.

Las calificaciones + el resumen del viaje de varios ciclos se
convierten en una fila `ProgressCommit`, la instantánea al estilo
Git de una sesión. Completar una sesión otorga XP (50 base ×
multiplicador de racha, más bonificaciones por ciclo), verifica las
insignias recién ganadas y actualiza tu racha. Ver
[Progreso](progress.md), [Panel](dashboard.md) y el
[concepto de Seguimiento](../concept/tracking.md).
