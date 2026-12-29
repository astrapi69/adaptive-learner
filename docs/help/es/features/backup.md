# Copia de seguridad y restauración

Adaptive Learner puede guardar todo tu estado de aprendizaje en un
único archivo y restaurarlo en otro dispositivo, en una
instalación nueva o tras cambiar de navegador. Encuentras todo en
**Ajustes → Datos**.

<!-- TODO: Captura de pantalla - Ajustes → Datos con los botones "Crear copia de seguridad" y "Restaurar" -->

---

## Qué contiene la copia de seguridad

Una copia de seguridad es un **snapshot completo**: todas las tablas
de datos (proyectos de aprendizaje, sesiones, progreso de
lecciones, errores a nivel de elemento, gamificación con
XP/racha/insignias, misiones, tarjetas de Anki, notas y más)
**más tus propios conjuntos de contenido y los que descargaste**, y
además un **snapshot de localStorage** (tus contribuciones, rutas de
aprendizaje propias y preferencias locales).

### Sets descargados: completos o como referencia

Tus propios sets siempre entran completos en la copia de seguridad. Un
set que descargaste entra como **referencia** (su fuente, su nombre y su
versión) cuando su fuente responde en el momento de la copia y todavía lo
ofrece; al restaurar, el set se descarga de nuevo. Todo otro set
descargado entra completo: uno que su fuente ya no ofrece y uno cuya
fuente no responde, por ejemplo porque estás sin conexión. El archivo
sigue siendo pequeño y no falta nada que no se pudiera descargar de nuevo.

Para que todos los sets descargados entren completos en la copia, por
ejemplo antes de pasar a un dispositivo sin conexión a internet, activa
**Incluir el contenido descargado** antes de crear la copia.

**También incluidos:** los repositorios de contenido conectados, las
invitaciones canjeadas y si el Learning Repository está activado.
En el modo navegador también se incluyen los resultados de tus
revisiones de contenido con IA, así que la insignia "Revisado por IA"
se conserva.

**No se incluyen**, por ejemplo:

- el token de acceso de un repositorio privado (vuelve a introducirlo
  tras restaurar);
- la carpeta del Learning Repository, que pertenece al dispositivo;
- en modo servidor, el progreso de lecciones y las grabaciones de voz
  que se hicieron sin conexión y aún no han llegado al servidor;
- los índices de búsqueda y las listas de medios en caché, el contador
  de la copia automática y la posición de la sincronización LAN.

En cambio, el ajuste que indica si la copia automática está activada sí
se incluye. En modo servidor, la app guarda en este navegador lo que se
genera sin conexión: hasta 50 cambios en el progreso de lecciones y en
las grabaciones de voz; si se acumulan más, se descartan los más
antiguos. Los transfiere por sí sola cuando vuelve la conexión mientras
la app está abierta, o en el siguiente inicio con conexión. De lo que se
genera sin conexión, solo entra en la copia de seguridad lo que ya ha
llegado al servidor; por eso, en modo servidor, no crees una copia de
seguridad hasta que la app haya estado de nuevo en marcha con conexión
después de aprender sin conexión y haya podido transferir los cambios.

Antes de exportar, la app muestra una vista previa **"Tu copia de
seguridad contiene…"** con recuentos de registros por área, para
que veas antes de guardar qué se está respaldando.

---

## Crear una copia de seguridad

1. Abre **Ajustes → Datos**.
2. Activa **Incluir el contenido descargado** si la copia debe llevar
   todos los sets descargados completos (desactivado por defecto, ver
   arriba).
3. Pulsa **Crear copia de seguridad**.
4. En modo navegador puro puedes elegir directamente una
   ubicación de guardado mediante la API File System Access
   ("Guardar en disco"); si el navegador no lo admite, la app
   descarga el archivo en su lugar.

**Copia de seguridad automática:** en el modo Local la app crea
instantáneas por sí sola: cada 10 sesiones o cada 7 días, lo que ocurra
primero. Guarda las tres más recientes. Está activada por defecto y
puedes desactivarla. No sustituye a una copia de seguridad descargada.

---

## Restaurar

1. **Ajustes → Datos → Restaurar**.
2. Selecciona el archivo de copia de seguridad.
3. La app importa cada tabla y desplaza hacia arriba hasta un
   **resumen por tabla** (añadido / actualizado / omitido), para
   que veas exactamente qué se ha cargado.

Si algo sale mal durante la importación, aparece un **aviso de
error persistente** (toast) que no desaparece por sí solo, de modo
que no se te pase ningún error. En modo desarrollador (Ajustes >
Diagnóstico y soporte), el mensaje incluye los detalles técnicos para abrir un
issue en GitHub.

Si la copia contiene sets descargados como referencias, la restauración
termina primero y después la app los descarga mientras el dispositivo
esté en línea. Un set que este dispositivo ya tiene no se descarga de
nuevo. Un aviso nombra los sets que no se pudieron descargar; descárgalos
más tarde, cuando estés en línea. Una referencia trae la versión actual
del set, no la que se guardó, y tu progreso se conserva como tras una
actualización del set.

Si la versión actual de un set cambia ejercicios en los que tienes
progreso, no se descarga: descárgalo en Mi contenido, donde la app
muestra qué cambiaría y ofrece conservar lo que aún coincide. Un set
cuya fuente no está conectada en este dispositivo se nombra con su
fuente; conecta la fuente en **Ajustes > Datos > Repositorios de
contenido**.

Si la misma lección está en este dispositivo y en la copia, ambas
se combinan: una lección completada sigue completada, salvo que se
haya reiniciado después de esa finalización. De dos lecciones en
curso se conserva la que llegó más lejos. Se conservan los
intentos, el mejor resultado y el historial de intentos de ambos
lados.

### Combinar o restablecer

Después de elegir el archivo, la app pregunta cómo se aplica la copia:

- **Combinar** está preseleccionado. Añade lo que le falta a este
  dispositivo y no borra nada. Lo que borraste después de la copia vuelve.
- **Restablecer a la copia** deja este dispositivo exactamente en el estado
  de la copia: tu progreso, tus propias lecciones y tus sets descargados.
  Todo lo que se añadió o cambió desde la copia se elimina y no se puede
  recuperar. Un diálogo te pide confirmación antes de que ocurra nada.

El diálogo de confirmación ofrece primero crear una copia del estado
actual. Hazla si quizá quieras recuperar algo que el restablecimiento
elimina.

Un restablecimiento no toca: tus claves de IA, los demás perfiles de
aprendizaje de este dispositivo y las listas que comparten todos los
perfiles (materias, catálogo de insignias).

Todos los perfiles de un dispositivo comparten los sets, así que un
restablecimiento los cambia para todos los perfiles. Un set descargado al
que la copia hace referencia no se borra si el dispositivo ya lo tiene, así
que no hace falta descargarlo de nuevo.

Un restablecimiento se hace por completo o no se hace. Si la copia no se
puede aplicar entera, no se cambia nada y la app te lo dice.

Una copia que pertenece a otro perfil solo se puede combinar: un
restablecimiento sustituiría todo tu perfil activo por los datos del otro.

Los valores que solo se guardan en este navegador, como los ajustes de
visualización, se aplican como al combinar: lo que contiene la copia
sustituye al tuyo, lo que no contiene se queda.

Un ajuste que cambiaste después de la copia vuelve al valor de la copia: la
restauración recupera el estado guardado. Dos cosas nunca se sobrescriben: el
perfil con el que este dispositivo ha iniciado sesión y el registro de
diagnóstico propio del dispositivo junto con su interruptor. Una copia incluye
el registro de diagnóstico para poder leerlo desde el archivo, pero al
restaurar no se toca el registro del dispositivo que restaura. La copia
completa de un clic en **Ajustes → Datos → Exportación de datos** contiene lo
mismo que la copia de **Crear copia de seguridad** con **Incluir el
contenido descargado** desactivado.

---

## Importación entre identidades

**No** tienes que ser el mismo usuario en el mismo dispositivo.

- **En un dispositivo vacío**, lo mejor es importar la copia de seguridad
  justo al empezar (ver "Copia de seguridad al primer inicio de sesión").
  La app adopta entonces el perfil de la copia de seguridad.
- **En un dispositivo en el que ya creaste un perfil**, puedes importar la
  copia de seguridad en Ajustes > Datos. Si pertenece a otro perfil, el
  diálogo de confirmación te lo dice antes de importar. El progreso de la
  copia de seguridad se asigna entonces a tu **perfil activo** y se combina
  con el tuyo: se añaden el progreso de las lecciones, los errores, las
  rondas, las grabaciones, los proyectos y el historial, y tu propio
  progreso se mantiene. La XP, la racha y los ajustes se toman de la copia
  de seguridad. Tu perfil activo sigue activo; no se crea un segundo perfil.

---

## Copia de seguridad al primer inicio de sesión

Mientras la app esté vacía, por ejemplo al abrirla por primera vez en un
dispositivo, la página de bienvenida ofrece **Restaurar desde una copia
de seguridad existente**. Así, tras cambiar de dispositivo o de navegador, vuelves de
inmediato a tu flujo de aprendizaje.

---

## Ambos modos de almacenamiento

La copia de seguridad y la restauración funcionan en **ambos**
modos de almacenamiento: servidor (API) y navegador puro
(Dexie/IndexedDB). La copia de seguridad es un **archivo `.alb`**: un
archivo ZIP que reúne las tablas de datos, la instantánea de
localStorage, los conjuntos de contenido que lleva completos y las
referencias a los demás. Los archivos `.alb` se
aceptan en Ajustes > Datos y en la página de bienvenida de una app
vacía. Las copias antiguas en un
único archivo JSON se siguen importando sin problemas, igual que las
copias antiguas que llevan todos los sets descargados completos.

Una copia de una versión más reciente de la app se restaura con
todo lo que conoce esta versión, y después un aviso indica qué se
omitió. Una copia que esta versión no puede leer, porque su
formato es demasiado nuevo o su versión no se puede leer, no se
importa, y un mensaje explica el motivo.

!!! note "Privacidad"
    La copia de seguridad queda por completo en tus manos. Solo se
    guarda allí donde tú la coloques: no se envía nada a ningún
    servidor.

---

## Páginas relacionadas

- [Ajustes](../user-guide/settings.md) - todas las acciones de datos de un vistazo
- [Varios repositorios de contenido](content-repos.md) - los repos conectados y las invitaciones canjeadas viajan con la copia
