# Mis lecciones: crear, guardar, compartir

**Mis lecciones** son lecciones que *tú* creas - convertidas al
mismo formato reproducible sin conexión que los conjuntos de
contenido descargados. Puedes crear una lección a partir de un
chat analizado, guardar una buena lección adaptativa para
reproducirla, exportar una lección para compartirla con alguien
e importar lecciones que otros han compartido. Estos pasos
funcionan sin conexión, y tus lecciones se quedan en tu
dispositivo hasta que uses una función que las transmita, por
ejemplo una contribución a la comunidad (pull request) o
"Compartir como repositorio", que suben la lección a GitHub, o una
revisión con IA, que envía su contenido a tu proveedor de IA.

Encontrarás **Mis lecciones** en la página **Importar** (`/import`),
debajo de los botones para importar y crear lecciones. Algunas de tus
lecciones aparecen además en **Contenido > Mi contenido** (`/content`),
en la vista de cuadrícula, dentro del contenido descargado
correspondiente.

---

## Crear una lección a partir de un análisis de chat

1. Importa un chat y **analízalo** (consulta *Importación*).
2. En el resultado del análisis, haz clic en **Guardar como
   lección sin conexión**.
3. Se muestra una vista previa con la estructura de la lección -
   cuántos ejercicios y pasos teóricos, el tiempo estimado.
   Ajusta el título si quieres.
4. Haz clic en **Guardar**. La lección aparece en **Mis
   lecciones**.

La lección se construye a partir de lo que encontró el análisis:

- **Teoría** del tema, resumen, subtemas, tus fortalezas y
  debilidades, patrones de errores comunes y cualquier currículo
  sugerido.
- **Ejercicios** del vocabulario extraído - emparejamiento y
  escribir-la-traducción de cada palabra, más relleno de huecos
  y ejercicios de orden de palabras a partir de cualquier oración
  de ejemplo.

Cuanto más rico sea el análisis (especialmente el vocabulario con
oraciones de ejemplo), más rica será la lección. Si no hay
suficientes elementos de vocabulario, obtendrás una **guía de
estudio solo teórica** y una sugerencia para importar un chat más
largo para obtener más material de práctica.

Las lecciones generadas se reproducen en el visor de lecciones
normal con puntuación completa, exactamente igual que una lección
descargada.

---

## Reproducir, editar, eliminar

Cada lección en Mis lecciones tiene:

- **Jugar** - ábrela en el visor de lecciones.
- **Editar** - abre el **creador de lecciones prerrellenado** con
  los metadatos, las tarjetas y los ejercicios de la lección. Si
  uno de tus conjuntos contiene **varias lecciones**, cada
  lección de su lista tiene su propio **Editar**; en el editor,
  **Lección de este conjunto** cambia a otra.
  Las lecciones de texto de libro abren directamente el editor de
  ejercicios; los metadatos del libro adjuntos se conservan. Al
  guardar eliges entre **Guardar cambios** (sobrescribe la misma
  lección - tu progreso de aprendizaje se conserva para las
  tarjetas sin cambios, las modificadas empiezan de cero) y
  **Guardar como copia** (crea una lección nueva y el original
  queda intacto). Las lecciones basadas en análisis siguen
  abriendo el análisis de chat subyacente. Las lecciones ajenas
  (descargadas) permanecen de solo lectura.
- **Eliminar** - elimínala (con confirmación).

---

## Combinar varias lecciones en un conjunto

Con **"Combinar en un conjunto"**, en Mis lecciones, marcas varias de tus
propias lecciones y las unes, ya sea en un **nuevo conjunto** (título,
descripción opcional, nivel) o en un **conjunto propio existente**. Si la
selección mezcla idiomas o niveles, un aviso que no bloquea lo indica (el
conjunto toma la combinación más común). Los archivos de lección que
coinciden en el nombre reciben automáticamente un sufijo numérico en lugar
de sobrescribirse. El conjunto combinado es un conjunto propio normal: lo
reproduces, exportas y compartes como siempre.

---

## Guardar una lección adaptativa

Cuando terminas una **lección adaptativa**, aparece un botón
**¿Guardar esta lección?** en el resumen. Guardar conserva una
instantánea que puedes reproducir más tarde desde Mis lecciones -
útil cuando una sesión adaptativa resultó especialmente provechosa.
La instantánea sigue siendo reproducible aunque el generador
adaptativo cambie en una versión posterior.

---

## Exportar y compartir

Cada lección en Mis lecciones se puede compartir. Exportar no requiere
ninguna cuenta; el pull request para la comunidad requiere una cuenta de
GitHub. Un token de GitHub agiliza el pull request y es necesario para
compartir un conjunto entero como repositorio propio:

- **Exportar** - descarga la lección como un único archivo `.json`.
- **Exportar como conjunto** - descarga un `.zip` de conjunto de
  contenido (manifiesto + lecciones).
- **Enviar** - abre el menú para compartir del sistema. Allí eliges
  quién recibe el conjunto, por ejemplo por mensajería o por correo
  electrónico. La otra persona lo abre con **Importar lección**. Si el
  navegador no puede compartir un `.zip`, el archivo es un `.txt`; la
  importación lee ambos. En un navegador sin menú para compartir archivos,
  el botón está desactivado y lo indica; usa allí **Exportar**.
- **Compartir con la comunidad** - conduce a un **pull request** en el
  repositorio oficial de contenido. El JSON de la lección queda en la
  ruta correcta del árbol de contenido, y la validación del repositorio
  se ejecuta automáticamente. El pull request es visible públicamente en
  GitHub desde el momento en que se crea. Un mantenedor lo revisa; si lo
  acepta, todos pueden descargar la lección. El pull request se crea por
  uno de dos caminos:
    - **Sin token** - para una sola lección, la app abre el editor de
      archivos de GitHub en la ruta correcta, con el título y la
      descripción del PR ya rellenados. La ruta, el título y la
      descripción van en la dirección con la que la app abre el editor;
      GitHub los recibe ya al abrirse el editor, antes de que confirmes
      nada. El contenido de la lección no va en esa dirección: la app
      descarga el archivo y tú pegas su contenido en el editor, de modo
      que el contenido llega a GitHub solo cuando confirmas allí. En un
      conjunto con varias lecciones, la app descarga los
      archivos y abre la página de subida de GitHub, donde tú los
      arrastras. En todos estos casos, GitHub crea el fork y el pull
      request solo cuando tú confirmas en GitHub.
    - **Con un token de GitHub** (Ajustes > Integraciones, consulta
      [Ajustes](settings.md#integraciones)) - compartes una sola lección sin salir de
      la app: la app hace un fork del repositorio, confirma la lección
      con un commit, abre el pull request y luego te muestra el enlace.
      Un conjunto con varias lecciones sigue el camino sin token. Si
      GitHub rechaza el token, el mensaje te remite a Ajustes >
      Integraciones.
- **Compartir como repositorio** - sube el conjunto entero, en el
  formato de repositorio de contenido, a un repositorio de GitHub tuyo
  (que se crea si aún no existe) en un solo commit. Eliges el
  repositorio (`owner/name`) y la rama y, cuando el repositorio se crea,
  si será privado o público; uno que ya existe conserva su visibilidad.
  Antes se ejecuta una comprobación de calidad: si encuentra problemas
  que las comprobaciones de un repositorio de contenido rechazarían, los
  enumera y el botón pasa a **Exportar de todos modos**. Compartir como
  repositorio requiere un token de GitHub y solo está disponible en la
  versión de navegador de la app; si no, el botón sigue visible pero
  desactivado, con el motivo como descripción emergente. Después puedes
  conectar el repositorio como fuente de contenido (consulta
  [Varios repositorios de contenido](../features/content-repos.md)).

Lo que compartes o exportas contiene el contenido de la lección, pero no
el progreso de aprendizaje ni el historial de errores de la app. Lo que
está en la lección va con ella, también lo personal: por ejemplo tu
nombre, si lo indicas al compartir y dejas que se muestre (entonces
figura en la lección y en el pull request), y, en una lección creada a
partir de un análisis de chat, todo lo que encontró el análisis,
incluidos el vocabulario y las frases de ejemplo de tu chat, tus puntos
fuertes y débiles y tus patrones de error frecuentes.

---

## Importar una lección

Todos los caminos de importación, con ejemplos para copiar y también para
lecciones y listas de vocabulario de una IA de chat, están en
[Importar lecciones](../content-creation/importing.md). En resumen:

En la página **Importar**, haz clic en **Importar lección**. Pega la
lección o elige una lección `.json` o un conjunto `.zip` o `.txt`. La
aplicación la valida y muestra una vista previa. Confirma para añadirla
a Mis lecciones. Si no es válida, verás un motivo específico en lugar de
una importación rota.

Esto cierra el ciclo: un aprendiz exporta una lección, otro la
importa y la reproduce - completamente sin conexión.

Una lección escrita por una IA de chat se importa de la misma forma:
copia la respuesta completa y pégala. [Crear lecciones con una IA](../content-creation/ai-authoring.md)
contiene el prompt para copiar y los pasos desde la respuesta de la
IA hasta la lección importada. Si pegas una tabla, la aplicación ofrece
continuar en **Importar tabla**.
