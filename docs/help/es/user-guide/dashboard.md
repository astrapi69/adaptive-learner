# El Panel

El Panel es tu base de operaciones. Se divide en tres pestañas:

- **Resumen** - dónde lo dejaste y qué hacer a continuación.
- **Actividad** - tu historial de aprendizaje y los análisis.
- **Misiones** - las misiones de hoy y tus insignias.

Resumen es la pestaña predeterminada. La pestaña activa forma parte
de la dirección (`?tab=activity`, `?tab=missions`), así que un
marcador o una recarga abren de nuevo la misma pestaña. Debajo de las
pestañas está la zona **Acciones rápidas**, que se ve siempre, en
cualquier pestaña.

## Resumen

La pestaña Resumen responde a "¿dónde estaba y qué toca ahora?". Las
tarjetas que no tienen nada que mostrar quedan ocultas, así que quien
empieza ve una página corta.

- **Continuar aprendiendo** - hasta tres conjuntos en los que has
  trabajado hace poco, el más reciente primero. Cada fila ofrece una
  sola acción: reanudar una lección en el paso en que la dejaste,
  abrir la siguiente lección tras una terminada o abrir las tarjetas
  de repaso pendientes. Un conjunto completado del todo aparece como
  terminado y queda por debajo de las filas en las que aún hay algo
  que hacer. Si no hay actividad reciente, la tarjeta muestra un breve
  estado vacío.
- **Activa la ayuda de IA (opcional)** - una invitación a conectar tu
  propio proveedor de IA. Aparece solo mientras no haya ninguna clave
  de API configurada, y **Más tarde** la oculta para siempre.
- **Para repasar** - el número de elementos que toca repasar y
  cuántos de ellos están atrasados, con **Abrir sesión de repaso** y
  **Repaso rápido**. Se oculta cuando no hay nada pendiente.
- **XP y Nivel** - tu nivel, tus XP totales y una barra de progreso
  hasta el siguiente nivel. Antes de tus primeros XP te pide que
  completes una sesión.
- **Racha** - tu racha actual, tu racha más larga y los congeladores
  que tienes disponibles.
- **Arcade** - la entrada al arcade, con tu saldo de tickets. La
  tarjeta pertenece al modo juego: con el modo juego desactivado no
  aparece; con el modo juego activado y el interruptor del arcade
  desactivado, explica qué interruptor está apagado y enlaza a los
  ajustes.
- **Continuar aprendiendo** (lecciones pausadas) - las lecciones que
  has pausado, la pausada más recientemente primero. Al abrir una, la
  app pregunta si quieres reanudarla o empezar de nuevo; un examen
  empezado comienza de nuevo, y la app te dice por qué. Se oculta
  cuando no hay ninguna lección pausada.
- **Áreas de enfoque** - un análisis de los errores que has cometido
  en las lecciones: tus puntos difíciles, el número de errores, el
  progreso del dominio e **Iniciar lección adaptativa**. Se oculta
  cuando no hay errores que analizar.
- **Tus favoritos** - las lecciones que has marcado más
  recientemente. Haz clic en una para abrirla o quita la marca con la
  X. Si aún no tienes favoritos, te indica que toques la estrella de
  una lección.

## Actividad

La pestaña Actividad reúne tu historial y los gráficos de análisis.

- **Para repasar** - la misma tarjeta de repaso que en la pestaña
  Resumen.
- **Racha** - una franja de actividad de siete días con la tendencia
  respecto a la semana anterior y, a continuación, el mapa de
  actividad: un año de días en columnas semanales de lunes a domingo,
  coloreados según cuántas sesiones hiciste ese día. El mapa se abre en
  la semana actual.
- **Perfil de aprendizaje** - el gráfico de radar de tu perfil de seis
  métodos de la evaluación, con una línea que nombra tu método más
  fuerte. Sin una evaluación terminada, la tarjeta ofrece **Continuar
  perfil de aprendizaje** (si dejaste una a medias) o **Crear perfil de
  aprendizaje**.
- **Sesiones** - fichas para sesiones, minutos, racha actual,
  comprensión media y estrés medio.
- **Progreso** - un gráfico de dos líneas con tus valoraciones de
  **comprensión** y **estrés** en tus sesiones más recientes, la más
  antigua a la izquierda.
- **Distribución de métodos** - una barra por método con el número y
  el porcentaje de sesiones que lo usaron, el método más usado
  primero.
- **Recomendaciones de herramientas** - herramientas externas que
  encajan con tu perfil, cada una con un breve "por qué" en el idioma
  de tu interfaz.
- **Práctica espaciada** - tarjetas de "haz esto a continuación" por
  método, según cuánto hace que lo practicaste por última vez (primera
  práctica, refrescar, repasar, practicar, mantener). Si descartas una
  tarjeta, queda oculta el resto del día.
- **Sesiones recientes** - tus últimas sesiones con método,
  comprensión, estrés y duración. Al hacer clic en una fila se abre la
  página Progreso.
- **Repositorio de aprendizaje** - un enlace a la instantánea
  versionada del progreso, las notas y la hoja de ruta de este
  proyecto.

Qué buscar en el gráfico de progreso: una línea de comprensión
ascendente es lo que quieres. Una línea de comprensión plana con
estrés creciente es la señal que vigila la heurística de cambio de
método; te sugiere cambiar de método.

## Misiones

- **Misiones de hoy** - las misiones diarias con su progreso y su
  recompensa de XP. Cada día llegan misiones nuevas. Puedes desactivar
  las misiones y ajustar su número y su mezcla de dificultad en
  Ajustes > Aprendizaje; con las misiones desactivadas, la tarjeta no
  aparece.
- **Insignias** - cuántas insignias has ganado, las más recientes y
  una pista sobre la siguiente. **Ver todas las insignias** abre la
  galería completa. Las insignias se agrupan en las categorías
  Primeros Pasos, Consistencia, Explorador de Métodos, Profundidad y
  Políglota; las ganadas tienen color, las bloqueadas quedan en gris.

## XP, nivel y racha

- Los **niveles** siguen una curva creciente:
  `threshold(n) = 50 * n * (n - 1)`, así que los niveles 1 a 5
  empiezan en 0 / 100 / 300 / 600 / 1000 XP.
- **XP por sesión** - 50 XP de base por sesión completada, más una
  bonificación por cada ciclo completado y otra la primera vez que
  terminas una sesión con un método. Un multiplicador de racha diaria
  añade un 25 % por día de racha, con tope a los 7 días (2,75x).
- **Congeladores de racha** - ganas un congelador por cada 7 días de
  racha y puedes tener hasta 3. Un congelador pausa tu racha en un día
  perdido en lugar de ponerla a cero.
- **Modo fin de semana** - con el modo fin de semana activado (en
  Ajustes > Aprendizaje), los sábados y domingos no rompen tu racha.

## Acciones rápidas

Debajo de las pestañas, en todas ellas:

- **Empezar una nueva sesión** - abre la página Sesión. El botón
  muestra el método de tu perfil de aprendizaje con el que empieza la
  sesión. Sin clave de IA en el modo navegador, el botón está
  desactivado.
- **Práctica de pronunciación** - solo para proyectos con una
  materia de Idiomas.
- **Crear una lección** - abre la creación de lecciones en el área de
  contenido.
- **Ruta de aprendizaje** - abre tu ruta de aprendizaje.
