# Lecciones de contenido y repasos

Una **lección de contenido** es una pequeña unidad de aprendizaje
hecha a mano (normalmente de 5 a 10 minutos) que se descarga de un
conjunto de lecciones público. Se ejecuta en un visor propio, no
en la sesión de chat con IA. Tras la lección, la app recuerda
exactamente qué palabras, parejas o frases respondiste mal y las
programa para una sesión de repaso enfocada más adelante.

Las lecciones son una **vía de aprendizaje alternativa** que no
requiere una clave de API de IA, ideal para probar la app o para
contenidos en los que el material curado funciona mejor que el
chat libre.

---

## De dónde provienen las lecciones

Las lecciones residen en **conjuntos de contenido**, pequeños
paquetes publicados en repos públicos de GitHub. El
**explorador de conjuntos** en `/content` enumera cada conjunto
disponible; haz clic en uno para descargarlo. El conjunto se
almacena en caché localmente (en el sistema de archivos en modo
backend, en IndexedDB en modo navegador puro), de modo que tras la
primera descarga puedas aprender sin conexión.

Si una fuente deja de ofrecer un conjunto que descargaste, el
conjunto sigue en tu contenido con tu progreso y puedes seguir
aprendiendo con él; la app te avisa una vez. Solo cuenta una fuente
que respondió: mientras una fuente está sin conexión o no se puede
alcanzar, no cambia nada. Una copia de seguridad guarda ese conjunto
completo, porque ya no se puede volver a descargar.

Cuando descargas una nueva versión de un conjunto, es posible que el
autor haya cambiado ejercicios que ya estás aprendiendo. Si eso te
costara progreso, la app pregunta antes: indica cuántas tarjetas de
repaso y lecciones guardadas dejan de coincidir. **Conservar el progreso
que sigue coincidiendo** mantiene el progreso que se puede asignar con
seguridad, **Conservar la versión actual** lo deja todo como está y
**Actualizar de todos modos** descarga la nueva versión. Las
actualizaciones automáticas retienen ese conjunto hasta que lo confirmes
con el botón **Actualizar** del conjunto.

La biblioteca incluida sigue creciendo en varios idiomas de contenido y
dominios; el explorador de conjuntos muestra el inventario actual. Cada
versión añade más: consulta el
[repo de conjuntos](https://github.com/astrapi69/adaptive-learner-content)
para ver el catálogo actual.

---

## Modos de lección

Puedes hacer una sola lección, o un conjunto entero, en distintos
**modos**. Un modo que eliges en una lección vale para esa lección; tu
modo predeterminado se fija en los ajustes (ver más abajo). El modo se
guarda con el intento, de modo que el progreso y las estadísticas saben
cómo has practicado:

- **Práctica** - el modo relajado predeterminado. Todas las ayudas
  siguen activas: pistas, repaso de teoría, lectura automática y mostrar
  la solución.
- **Examen** - recuperar lo aprendido en condiciones realistas. Las
  pistas, el repaso de teoría, la lectura automática y la solución quedan
  ocultos; los comentarios se aplazan hasta el final, donde obtienes una
  **vista de resultado** propia con un **veredicto de aprobado o
  suspenso** según un **umbral para aprobar** configurable y un **50 %
  más de XP** que en la práctica, apruebes o no. Si el conjunto trae sus propias
  reglas de evaluación, el examen las usa en lugar de tu umbral:
  aprobado/suspenso con la marca del conjunto, una nota o un porcentaje
  con una marca recomendada. La vista de resultado indica entonces que se
  aplicaron las reglas del conjunto. Antes de la primera respuesta, un
  aviso te recuerda que solo verás al final si una respuesta era correcta
  y que no puedes volver atrás.
- **Con tiempo** - una cuenta atrás por ejercicio. Puedes elegir la
  dificultad: **Relajado** (2× tiempo), **Normal** o **Rápido** (0,7×
  tiempo). Cuando se acaba el tiempo, la respuesta se bloquea; al final
  obtienes estadísticas de tiempo (respondidos a tiempo, media / más
  rápido / más lento).
- **Entrenar errores** - repite solo los ejercicios que antes
  respondiste mal. La entrada está condicionada y aparece cuando tienes
  errores que entrenar.
- **Inverso** - invierte la dirección del ejercicio (p. ej. producir en
  lugar de reconocer). Los tipos de ejercicio que no se pueden invertir
  se muestran en su formato original.
- **Aleatorio** - intercala y mezcla el orden para que no puedas confiar
  en la pura memoria muscular.
- **Infinito** - sigue ofreciendo ejercicios de forma continua para una
  práctica sin final fijo.

En **Ajustes > Aprendizaje > Modo de lección** estableces el **modo
predeterminado** (Práctica, Examen o Con tiempo), el umbral para aprobar
el examen y la dificultad del modo con tiempo.

---

## El flujo de la lección

Abre un conjunto, elige una lección y el **visor de lecciones** te
guía paso a paso por cada tarjeta y ejercicio:

1. Las **tarjetas** presentan material para leer. Haz clic en
   "Siguiente" cuando estés listo.
2. Los **ejercicios** comprueban lo que has recordado. Los tipos
   principales:
   - **Emparejamiento** - toca una ficha y luego su pareja en la otra
     columna (palabra ↔ traducción); puedes empezar por
     cualquiera de los dos lados. Las
     dos fichas de una pareja encontrada comparten un **color
     propio** y una **insignia numérica**, de modo que la
     asociación sea reconocible de forma segura para daltónicos
     (no solo por color), y al resolver una pareja se reproduce
     una breve **animación** para que la conexión sea fácil de
     seguir. Para cambiar una pareja, toca una ficha ya
     emparejada y luego su nueva pareja: la pareja se traslada.
     Si la nueva pareja ya estaba emparejada, las dos parejas
     intercambian sus compañeras, así que el número de parejas
     nunca baja. Un simple toque nunca deshace una pareja;
     **Ctrl/Cmd+Z** deshace la última pareja que formaste.
   - **Elección de imagen** - elige la imagen que corresponde a la
     pista.
   - **Texto libre** - escribe la respuesta.
   - **Fichas de palabras** - compón una frase a partir de fichas.
   - **Texto con huecos** - completa los huecos de una frase
     (también se genera específicamente a partir de tus errores, ver
     más abajo).
   - **Opción múltiple** - elige una o (según la tarea) varias
     respuestas correctas.

   Además, un conjunto puede incluir **tipos de extensión**:
   categorización, corrección de errores, comprensión lectora,
   cuestionario calificado y **dictado de audio** (escuchar y
   luego transcribir).

Si un ejercicio lleva una **dificultad** asignada por el autor,
una pequeña insignia indica el nivel (**Fácil / Media /
Difícil**). Es pura transparencia: puedes ver por qué el generador
adaptativo puede proponer una tarjeta antes o con más frecuencia -
la insignia no cambia ni la puntuación ni el orden.

Un hueco de un **texto con huecos** puede ser de cuatro formas: *escribir*
la respuesta, *elegir* una opción de una lista, llenar los huecos con un
[banco de palabras](#word-bank) o, cuando hay varias respuestas correctas,
**"selecciona todas las que correspondan"** (un hueco de selección
múltiple con casillas que solo cuenta como correcto si eliges exactamente
el conjunto correcto, ni más ni menos). La variante de varias respuestas
permite a los autores escribir preguntas como *"¿Cuáles de estos son
primos? 2, 4, 5, 9"* sin un tipo de ejercicio de "opción múltiple" aparte.
Cuando construyes tú mismo una lección, eliges en el editor de ejercicios
entre escribir, elegir una opción y el banco de palabras, e introduces
allí las respuestas incorrectas.

Una barra de progreso en la parte superior sigue cuánto has
avanzado en la lección. Puedes parar en cualquier momento: tu
progreso se guarda paso a paso y continúa donde lo dejaste. La
excepción es el examen: un examen empezado solo cuenta si se hace de
una vez, así que al volver a abrirlo empieza de nuevo. Una ronda
empezada en otro modo tampoco continúa como examen, ni una ronda de
examen como práctica; en ese caso la lección empieza de nuevo. Puedes
cambiar el modo hasta la primera respuesta de la ronda.

### Texto con huecos con banco de palabras {#word-bank}

Un **banco de palabras** es una selección de palabras ya escritas debajo
de una frase con huecos. En lugar de escribir la respuesta, colocas la
palabra adecuada en cada hueco. A menudo hay más palabras que huecos: las
que sobran son incorrectas y se quedan en el banco.

| Parte | Ejemplo |
|---|---|
| Frase | `Nosotros ___ el sábado ___ cine.` |
| Banco de palabras | `va`, `al`, `vamos`, `a la` |
| Correcto | Nosotros **vamos** el sábado **al** cine. |

Así resuelves el ejercicio:

1. Toca una palabra. Ocupa el siguiente hueco vacío y queda atenuada en
   el banco de palabras.
2. Si no encaja, toca el hueco lleno: la palabra vuelve al banco de
   palabras.
3. Cuando todos los huecos estén llenos, toca **Comprobar**. Los huecos
   correctos se ponen en verde y los incorrectos, en rojo.

Con el teclado, llegas a una palabra con **Tab** y la colocas con
**Enter**.

Con las **fichas de palabras** compones la frase entera. Con el banco de
palabras la frase ya está escrita y solo faltan los huecos.

Para crear tú mismo un ejercicio así, consulta
[Crear un texto con huecos con banco de palabras](../content-creation/overview.md#word-bank-exercise).

### Atajo Enter

Puedes manejar toda la lección con el teclado: **Enter** comprueba
un ejercicio respondido y luego pasa al siguiente paso; los campos
de texto libre y de texto con huecos se envían con Enter (sin
salto de línea). Los controles que necesitan Enter por sí mismos
mantienen la prioridad. El atajo es conmutable en **Ajustes →
Aprendizaje** (activado por defecto) y también vale en la
repetición de errores ("Repetir errores").

### Enlaces de ejemplo y de teoría

- **Ver ejemplo:** un paso de teoría puede llevar un enlace
  opcional a un ejemplo detallado, que aparece como botón "Ver
  ejemplo".
- **Releer la teoría:** un ejercicio muestra un enlace
  discreto a la teoría precedente más cercana; desde ahí, "Volver
  al ejercicio" te lleva de nuevo a la tarea. Así consultas una
  regla sin perder el hilo.

### Lectura en voz alta en la lección

Los pasos de teoría se pueden leer en voz alta: con el botón de lectura
del paso, con **"Leer todo"** o, con **"Lectura automática"** en las
opciones de la lección, en cada paso por sí solo. Mientras se lee, un
pequeño reproductor ofrece pausa/reproducir y el paso anterior y el
siguiente. La **X** termina la lectura para esta lección; con "Lectura
automática" activada, la siguiente lección vuelve a leerse en voz alta.
Para desactivarla de forma permanente, usa el interruptor **"Lectura
automática"**.

Si tu dispositivo y tu navegador no tienen ninguna voz para el idioma de
la lección, los botones de lectura están desactivados e indican **"No hay
voz disponible para ..."**. Instala una voz para ese idioma en los ajustes
de tu sistema operativo y luego vuelve a cargar la app.

### El resumen

Cuando se completa el último ejercicio, aparece el **resumen de la
lección**:

- Una **valoración de estrellas de 0 a 3** basada en tu
  resultado:
  - **3 estrellas** ≥ 90 % correcto
  - **2 estrellas** ≥ 75 %
  - **1 estrella** ≥ 50 %
  - **0 estrellas** por debajo del 50 %

  En un examen con reglas de evaluación propias del conjunto no hay
  valoración de estrellas; cuenta el veredicto del conjunto.
- Un **desglose ejercicio por ejercicio** (el resumen de respuestas de
  la evaluación detallada) que muestra qué ejercicios has aprobado y
  cuáles contenían errores (con la respuesta correcta para los
  fallados).
- **"Corregir errores (N)"** mientras haya errores de este intento sin
  corregir (consulta la ronda de corrección más abajo).
- **Lección siguiente**, **Practicar de nuevo** y **Volver al
  explorador de contenido** como botones, para que la siguiente acción
  esté a un clic de distancia.

Si logras 3 estrellas al primer intento, se reproduce una pequeña
animación de celebración. (Si tienes activado el ajuste del SO
"reducir movimiento", la animación lo respeta.)

### Configurar el resumen

Tú eliges qué secciones muestra el resumen al final de la lección y en
qué orden, en **Ajustes → Aprendizaje**. Las secciones son: Resultado y
estadísticas, Recompensa de XP, Aviso de favoritos, Compartir resultado,
Resumen de respuestas, Exportar resultado, "Por qué fallaste estas", la
ronda de corrección y Sugerencias de próximos pasos. Solo el resultado y
la recompensa de XP están activados por defecto: la vista compacta que
cabe en una pantalla de móvil. Todo lo demás se abre con el botón
**"Evaluación detallada"**, justo debajo del título, sin cambiar el
ajuste. Las acciones para continuar permanecen visibles en todo momento.

### Exportar el resultado

En la **Evaluación detallada**, el resumen ofrece **"Copiar resultado"** y **"Guardar como
archivo"**. Ambos generan un **informe Markdown** con tu
puntuación, un desglose error por error (tu respuesta + la
respuesta correcta) y las áreas que aún son débiles. El informe se
presta para pegarlo en un asistente de IA que te ayude de forma
específica. La exportación es un generador puro sin backend y
funciona en ambos modos de almacenamiento.

---

## Seguimiento de errores a nivel de elemento

Cada respuesta incorrecta en cada tipo de ejercicio escribe una
línea que apunta al **elemento concreto que fallaste**: la palabra,
la pareja o la frase individual. La app NO recuerda solo "lograste
6/10 en la lección 3"; recuerda "te costó especialmente *bonjour*
y *merci*".

Cuando respondes el mismo elemento correctamente **3 veces
seguidas**, se marca como **dominado** y se elimina de la cola de
repaso. Si más tarde respondes mal un elemento dominado, **vuelve
a bajar** a la cola. Un dominio fallado es un dominio olvidado.

---

## La cola de repaso

Cuando tienes uno o más elementos que necesitan repaso, aparece la
**tarjeta de repaso** en el Panel. Muestra:

- Cuántos elementos están pendientes
- Cuántos están **vencidos** (pasada la fecha de repaso prevista)
- **Abrir sesión de repaso**, que abre una mini sesión enfocada, y
  **Repaso rápido**, lo mismo con 5 elementos como máximo

La programación utiliza tres niveles, basados en cuántas veces
seguidas has respondido bien el elemento:

| Racha correcta | Próximo repaso |
|---|---|
| 0 | 1 día después |
| 1 | 3 días después |
| 2 | 7 días después |
| 3 (dominado) | eliminado de la cola |

Dentro de la cola, las entradas se ordenan: **primero las
vencidas**, luego por **número de errores en orden descendente**,
luego por **error más reciente primero**. Así suben los elementos
con los que más te cuesta.

### Bonificación del modo examen

Responder correctamente un elemento en el **modo Examen** es una prueba
más sólida de que lo recuerdas que acertarlo en la práctica relajada: lo
recordaste bajo presión y sin comentarios inmediatos. Por eso, un
elemento acertado en un examen obtiene un **intervalo más largo hasta el
próximo repaso** que la misma respuesta correcta en el modo Práctica. (Es
el reflejo de usar una pista, que *acorta* el intervalo.) La bonificación
vale en ambos modos de almacenamiento, así que quienes aprenden solo en
el navegador tienen la misma programación.

---

## Sesiones de repaso

Una sesión de repaso en `/review/:setId` sintetiza una
**mini-lección sobre la marcha** a partir de las entradas
superiores de tu cola. Estrategia mixta:

- Si fallaste originalmente una palabra en un ejercicio de
  **emparejamiento** o de **elección de imagen**, haces exactamente ese
  ejercicio de nuevo (con una mezcla nueva, no solo memoria
  muscular).
- Si fallaste algo en **texto libre** o **fichas de palabras**, el
  repaso intenta generar un ejercicio de **texto con huecos** que
  apunte exactamente a la palabra fallada. El mismo conocimiento en
  otra forma: se entrena la flexibilidad, no solo la repetición de
  un formato de ejercicio específico.
- Si para un elemento no se puede construir un texto con huecos
  correcto (p. ej. cuando la consigna original no contenía la
  respuesta en la frase), el repaso reproduce silenciosamente el
  ejercicio original. Nunca obtienes un paso roto o vacío.

Cada paso de un repaso procede de una de tus lecciones. Si esa
lección tiene una parte de teoría antes del ejercicio, el paso
muestra **"Releer la teoría"**: abre la teoría de esa lección, con
su título, en una ventana. Al cerrarla vuelves al mismo paso, con
tu respuesta y tu progreso intactos.

Cuando completas una sesión de repaso, se ejecuta la misma
maquinaria de valoración + estrellas + seguimiento de elementos.
Domina 50 elementos mediante repasos y consigues la insignia
**Maestro del Repaso**.

## Ronda de corrección al final de la lección

Cuando completas una lección con errores, el resumen compacto muestra
**"Corregir errores (N)"** justo encima de las acciones para continuar;
N es el número de errores de este intento que siguen sin corregir. El
botón abre la **ronda de corrección** directamente en el primer
ejercicio y no cambia ningún ajuste. En la **evaluación detallada**, o
si marcas la sección en **Ajustes → Aprendizaje → Resumen tras las
lecciones**, la ronda aparece en el resumen como la sección **"Corrige
tus errores"** y se abre con **"Corregir ahora"**. Toma hasta cinco
errores concretos de esa lección y ofrece cada uno como un texto con
huecos nuevo que apunta exactamente a la palabra / el artículo fallado.

- **Omitible en cualquier momento.** Las acciones para continuar
  permanecen visibles: la ronda de corrección es práctica voluntaria,
  no una barrera.
- **Aparece solo si hay algo que corregir.** Las lecciones con
  puntuación perfecta la omiten por completo. Si los errores no se
  pueden reformular en un texto con huecos correcto (algo poco
  frecuente), la sección se llama **"Repite tus errores"** y ahí
  repites los ejercicios fallados.
- **Cada texto con huecos completado cuenta para el dominio.** La
  ronda de corrección escribe los mismos registros de seguimiento
  de elementos que la lección principal; tu racha en esos
  elementos avanza hacia el umbral de dominio de 3 correctas.

Al final aparece una breve línea "{n} elementos mejorados" para
que veas el efecto de tu práctica adicional.

Después de la ronda, o en cuanto se corrige un error de este intento,
aparece debajo **"Tus correcciones"**: "Primer intento: X de Y
correctas", "N de M corregidos" y cada error con su estado
(**Corregido** / **Aún pendiente**), tu primera respuesta junto a la
correcta y, mientras siga pendiente, la explicación del ejercicio. El
final de **"Repetir errores"** muestra el mismo resumen cuando lo abres
desde el resumen de la lección. El resumen compacto muestra "N de M
corregidos" en cuanto hay algo corregido; cuando todos los errores
están corregidos, el botón "Corregir errores (N)" desaparece. En la
**evaluación detallada**, el resumen de respuestas y "Por qué fallaste
estas" marcan cada error como **Corregido** o **Aún pendiente**; un
error corregido sigue apareciendo ahí.

## Feedback visual de diferencias

Las respuestas incorrectas de
texto libre y de fichas de palabras muestran una
**diferencia a nivel de token** entre tu entrada y la respuesta
canónica. Tres colores, nunca solo color:

- **Rojo tachado** - lo que escribiste y no correspondía (con una
  marca × para usuarios daltónicos).
- **Verde** - lo que la respuesta canónica contiene y pasaste por
  alto (con una marca +).
- **Amarillo** con flecha → - una palabra ligeramente incorrecta,
  representada como `tu-palabra` → `esperada`.

Los lectores de pantalla leen cada marca como una frase en el idioma de
tu interfaz, por ejemplo "Sobra: …", "Falta: …" o "Escribiste …, se
esperaba …", y se saltan los símbolos visibles.

La misma diferencia aparece en el resumen de la lección, en el
desglose de cada ejercicio, para cada respuesta de texto libre o
de fichas de palabras cuya entrada del usuario conoce el
almacenamiento.

---

## XP e insignias

Cada lección completada otorga XP según una fórmula de estrellas:

- **30 XP** de base
- **+10 XP por estrella** lograda (0 → 0, 1 → +10, 2 → +20, 3 →
  +30)
- **+20 XP de bonificación** si consigues 3 estrellas al primer
  intento (cada paso con intentos = 1, sin repeticiones)
- El mismo **multiplicador de racha diaria** que en las sesiones
  de chat (+25 % por día consecutivo, con tope a los 7 días)

Cuatro insignias nuevas se desbloquean en torno a las lecciones:

- **Primera Lección** - completa tu primera lección de contenido.
- **10 lecciones completadas** - completa 10 lecciones de
  contenido.
- **Racha de 3 Estrellas** - logra tres lecciones seguidas con 3
  estrellas.
- **Maestro del Repaso** - domina 50 elementos mediante repetición
  espaciada.

Las lecciones completadas también cuentan para tu **racha
diaria**, de modo que aprender con lecciones de contenido llena el
mapa de calor del mismo modo que las sesiones de chat.

---

## Modos de almacenamiento

Las lecciones funcionan en **ambos** modos de almacenamiento: API
(backend) y Dexie (solo navegador / GitHub Pages). El seguimiento
de errores a nivel de elemento y la programación SRS se ejecutan
de forma idéntica contra IndexedDB en modo navegador puro, de modo
que quienes visiten la página pública de GitHub Pages obtengan el
ciclo completo de repaso sin backend.

La gamificación también está alineada: en
modo navegador puro consigues por las lecciones completadas **los
mismos XP e insignias de lección** que en modo servidor; la lógica
de estrellas, racha e insignias está portada a TypeScript y
asegurada contra valores de referencia idénticos. Ya no hay
ninguna diferencia funcional entre los modos al completar una
lección.

---

## Privacidad

Todos los progresos de lecciones, las líneas de errores de
elementos, los estados de la cola de repaso y los datos de
programación de repasos se almacenan: en el modo local, en tu
navegador (IndexedDB), y en el modo API, en la base de datos del
backend al que está conectada la app; quien opera ese backend
tiene acceso a ella. El progreso de lecciones y las grabaciones
de voz que se generan sin conexión en el modo API esperan en tu
navegador hasta su transferencia (consulta
[Copia de seguridad](../features/backup.md)).
Otros reciben partes de ellos solo cuando las necesita una
función. Un ejemplo es la sesión de chat con IA: las lecciones
en sí no usan IA, pero una sesión de chat con IA envía a tu
proveedor de IA, entre otras cosas, tus lecciones completadas
con sus resultados y tus errores recientes, cada uno con tu
respuesta, la respuesta correcta y el número de veces que lo
cometiste. Una sesión a partir de un chat importado envía, en
lugar de tu progreso, el análisis y el historial de ese chat.
La [política de privacidad](../legal/privacy.md) describe qué
datos van a otros y cuándo.
