# Explorador de contenido

El **explorador de contenido** ("Mis contenidos") es la **pestaña Mi
contenido del área de Contenido** en `/content`. Muestra solo los
conjuntos de lecciones que ya has descargado, con el campo de búsqueda
arriba y tu catálogo local debajo. Para encontrar y descargar
conjuntos *nuevos*, usa la pestaña **Descubrir**; consulta
[Descubrir contenido](discover.md). Descubrir es la **pestaña
predeterminada**, así que al abrir `/content` llegas al catálogo;
cambia a *Mi contenido* cuando hayas descargado algo.

El encabezado de la página lleva el título **Mis contenidos** y un
pequeño **botón de información** (el icono ⓘ). El texto introductorio
ya no se muestra de forma permanente: haz clic en el botón de
información para leer para qué sirve esta pestaña (tu contenido
descargado, con sus fuentes) sin que ocupe espacio el resto del
tiempo.

<!-- TODO: Captura de pantalla - Explorador de contenido con título, botón de información, conmutador de vista y árbol de conjuntos -->

---

## Búsqueda

Arriba del todo hay un **campo de búsqueda de ancho completo**. Filtra
al instante (con antirrebote, contra el catálogo almacenado en caché
localmente) por títulos de conjuntos, descripciones, dominio, títulos
de lecciones, anversos y reversos de tarjetas, y etiquetas. La búsqueda
es **tolerante** a mayúsculas y minúsculas y a los acentos, y reconoce
los dígrafos alemanes (ae/oe/ue/ss). Los resultados sustituyen el árbol
del catálogo, con resaltado, número de coincidencias y estado vacío.
`Cmd/Ctrl + K` salta directamente al campo de búsqueda.

---

## Vista de lista y de cuadrícula

Un **conmutador de vista** te permite cambiar cómo se muestran tus
conjuntos descargados:

- **Vista de lista** - una lista compacta y plana que se recorre
  rápido, sobre todo en el móvil. Es la vista **predeterminada**.
- **Vista de cuadrícula (fichas)** - la vista de árbol más completa
  *origen → destino → nivel*.

Tu elección es una **preferencia global de vista de contenidos**: vale
para las pestañas *Mi contenido* y *Descubrir* y se recuerda entre
visitas. También puedes ajustarla en **Ajustes > General >
Apariencia**. (Si antes habías elegido la cuadrícula, esa elección se
conserva; solo los usuarios nuevos empiezan con la lista.)

La vista de lista pone primero los conjuntos para el idioma de tu app.
La vista de cuadrícula ordena dentro de cada nivel por **fecha de
descarga**, los descargados más recientemente primero, así que lo que
acabas de descargar es fácil de encontrar.

> **Continuar aprendiendo se ha movido.** El panel "Continuar
> aprendiendo" ya no está en esta pestaña: vive en el **Panel**, que es
> su único lugar. Consulta [Panel](../user-guide/dashboard.md).

---

## Seleccionar y gestionar conjuntos descargados

En *Mi contenido* puedes **seleccionar varios** conjuntos descargados y
**eliminarlos en bloque** con una sola acción. También puedes
**filtrar** la lista, incluso **por fuente**, para reducirla a lo que
buscas.

---

## Idiomas y conocimiento

En la vista de cuadrícula, el catálogo se divide en dos árboles:

- **Idiomas** - como árbol *idioma de origen → idioma de destino →
  nivel*, que empieza por el idioma de tu app. Los conjuntos para
  otros idiomas de origen están en el grupo plegado **Otros idiomas de
  origen**.
- **Conocimiento** - dominios no lingüísticos (p. ej. programación,
  psicología) con sus propios iconos.

---

## Enlace directo a un solo conjunto

Cada conjunto tiene su propio **enlace directo** en
`/content/set/:setId`, que abre ese conjunto sin pasar por el árbol del
catálogo. Abre el enlace y llegas al conjunto, en ambos modos de
almacenamiento. Esto es lo que hace posible **compartir un conjunto
concreto**: un código QR o un enlace para compartir puede apuntar a un
conjunto determinado y no solo a la raíz de la app.

Si el conjunto procede de un repositorio recomendado que aún no has
añadido, la página muestra el conjunto y nombra el repositorio del que
procede. **Añadir y empezar** añade ese repositorio a tus fuentes de
contenido, descarga el conjunto y abre su primera lección.

Si ningún repositorio contiene el conjunto, la página muestra un
**aviso amable de "no encontrado"** con un camino de vuelta al
catálogo, en lugar de un error. Cuando no tienes conexión, también lo
dice: no se pudieron consultar los repositorios recomendados.

---

## Insignias de origen y filtro de origen

En la vista de cuadrícula, cada conjunto descargado lleva una **insignia
de origen** que muestra de dónde procede; la vista de lista no muestra
ninguna:

- **Incluido** - integrado en la app.
- **GitHub** - de un repositorio de GitHub.

Un conjunto de un repositorio que has conectado tú muestra además cuánta
confianza tiene ese repositorio: **Oficial** (de la lista curada de
recomendaciones), **Privado**, **Validado** o **No verificado**. Consulta
[Revisión de contenido con IA](../user-guide/ai-validation.md) para saber
qué significan.

Un **filtro de origen** te permite mostrar solo los conjuntos de una
fuente determinada cuando lo necesites. Más información en
[Varios repositorios de contenido](content-repos.md).

---

## Compartir con códigos de invitación

Si tienes un **repositorio de contenido privado** y has configurado un
token para ese repositorio, puedes generar un **código de invitación**
(con código QR y enlace) que comparte el acceso a ese repositorio. Otra
persona **canjea el código de invitación** para añadir el repositorio a
sus propias fuentes. Consulta
[Varios repositorios de contenido](content-repos.md).

---

## Recomendaciones de libros

Si el catálogo mantiene libros recomendados para un dominio
(`books.yaml`), el explorador de contenido los muestra como
**literatura complementaria** de ese dominio. Funciona en ambos modos
de almacenamiento y no necesita backend. Formato y mantenimiento:
[Recomendaciones de libros](../content-creation/books.md).

---

## Filtro de materias

Si has asignado materias a tus proyectos de aprendizaje, el
**Panel** muestra un filtro de materias que enumera **solo las
tuyas** (oculto cuando no hay ninguna), ordenadas por **uso más
frecuente** y agrupadas por categoría a partir de más de cinco
entradas.

---

## Mis lecciones (ahora en la pestaña Importar)

Las lecciones que creaste o importaste tú, junto con los **botones de
acción** para importar y crear, se han trasladado a la **pestaña
Importar** del área de Contenido. Allí están junto a la importación de
chats, como un único lugar para "traer tu propio contenido", con las
mismas acciones para reproducir, editar, eliminar, exportar y
compartir. La pestaña *Mi contenido* conserva el árbol de conjuntos
descargados (con tus lecciones propias integradas en el nodo publicado
correspondiente y un contador "(+N propias)"). Cómo importar lecciones,
también las que una IA de chat escribió para ti, se muestra con ejemplos en
[Importar lecciones](../content-creation/importing.md). Cómo construir tus
propias lecciones se explica en
[Crear lecciones](../content-creation/overview.md).

---

## Páginas relacionadas

- [Lecciones y repasos](../user-guide/lessons.md) - el flujo de la lección
- [Varios repositorios de contenido](content-repos.md) - conectar y gestionar orígenes
- [Mis lecciones](../user-guide/my-lessons.md)
