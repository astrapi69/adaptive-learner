# Varios repositorios de contenido

Las lecciones provienen de **repositorios de contenido**, repos
públicos de GitHub que agrupan conjuntos estructurados de
lecciones. No estás limitado al catálogo oficial: Adaptive Learner
puede cargar varios repositorios a la vez, conectar los tuyos
propios y recomendar repos curados (EXP-023).

<!-- TODO: Captura de pantalla - Ajustes → Datos → sección Repositorios de contenido con el repo oficial + un repo propio -->

---

## El repositorio oficial

El repo oficial
[`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
siempre está cargado y no se puede eliminar. Proporciona el
catálogo estándar mantenido (cursos de idiomas, fundamentos de
Python, psicología y más). En la vista de cuadrícula de **Mi
contenido**, sus conjuntos llevan la insignia de origen **GitHub**.

Además, una selección de lecciones está **integrada** directamente
en la app (Incluido), de modo que la página pública de GitHub
Pages muestre contenido de inmediato incluso sin conexión a la
red. Si un conjunto existe tanto incluido como en el repo oficial,
gana la versión más alta; en caso de empate, se prefiere la
variante de GitHub.

---

## Conectar un repositorio propio

En **Ajustes → Datos → Repositorios de contenido** añades una URL
de repo de GitHub. La app comprueba el repo automáticamente
(consulta *Niveles de confianza* más abajo), sincroniza el
catálogo de lecciones y lo almacena localmente en la misma caché
que el contenido oficial (sistema de archivos en modo servidor,
IndexedDB en modo navegador puro).

- **Sincronización manual y automática.** Puedes pulsar
  "Sincronizar ahora" en cualquier momento; además, cada repo se
  actualiza por sí solo cuando abres la app con conexión y su última
  sincronización es de hace más de 24 horas.
- **Insignia de confianza.** En la vista de cuadrícula de **Mi
  contenido**, los conjuntos de tu repo llevan una insignia que muestra
  cuánta confianza tiene (consulta *Niveles de confianza* más abajo).

---

## Gestionar varios repositorios

Puedes conectar todos los repos que quieras. En la lista de
**Ajustes → Datos** puedes:

- **Añadirlos** mediante la URL del repo,
- **Eliminarlos** (el repo oficial queda protegido),
- **Reordenarlos** con **Mover arriba** y **Mover abajo** - el orden
  determina la **prioridad**. Si dos de tus repos contienen el mismo
  conjunto, en la versión de navegador gana el que está más abajo, y tu
  propio repo gana siempre al oficial. En la app de escritorio con su
  propio backend gana la versión más alta del conjunto, y el orden solo
  cuenta en caso de empate.

Las instalaciones más antiguas con un solo repo conectado se
migran automáticamente a la nueva presentación en lista.

---

## Compartir repositorios

Puedes compartir un repo mediante un **enlace directo** y un
**código QR**. Un enlace del tipo `/add-repo?...` abre en el
receptor directamente el cuadro de diálogo "Añadir repositorio"
con la URL precargada; el código QR hace lo mismo en el
smartphone. Así compartes un curso con tu grupo de estudio sin
teclear nada a mano.

Para compartir un solo conjunto, usa el botón **Compartir** que
está a su lado. Un conjunto del repositorio oficial, o de un
repositorio recomendado, recibe un enlace corto del tipo
`/content/set/<id>`. Abre el conjunto directamente; si el conjunto
procede de un repositorio que el receptor aún no ha añadido, la app
ofrece añadirlo. El enlace sigue siendo válido mientras el conjunto
conserve su identificador. Cualquier otro conjunto recibe un enlace
`/add-repo` que primero añade su repositorio.

<!-- TODO: Captura de pantalla - Cuadro de diálogo para compartir con código QR -->

---

## Niveles de confianza

Cada repo conectado pasa por una **validación técnica
automática**, que se ejecuta de nuevo en cada sincronización. De
ahí resulta un nivel de confianza:

| Nivel | Significado |
|---|---|
| **0** | Aún no validado o validación fallida. |
| **1** | Técnicamente válido: al menos una lección, sin contenido ejecutable. |
| **3** | **Recomendado oficialmente** - de la lista curada de recomendaciones. |

La validación es puramente técnica (estructura + seguridad). Una
valoración de contenido/basada en la comunidad (confianza 2)
necesita un servicio de backend compartido y está aplazada por
ahora.

---

## Repositorios recomendados

El repo oficial mantiene una lista curada
(`recommended-repos.json`). En **Ajustes → Datos** hay a partir de
ella una sección de descubrimiento en la que añades repositorios
recomendados con **un clic**. Aparecen con la insignia
**Oficial** (confianza 3).

---

## Registrar tu propio repositorio

En **Ajustes → Datos → Fuentes**, **Registra tu repositorio** propone
tu propio repositorio de contenido para el directorio oficial
(`recommended-repos.json`) que lee la búsqueda entre repositorios.

1. Elige uno de tus repositorios conectados, o introduce su URL de
   GitHub y la rama; luego dale un título y, si quieres, una
   descripción de una línea.
2. **Preparar envío**: la app consulta el commit actual del
   repositorio, ejecuta la misma comprobación técnica que al conectar
   un repositorio, lee los pares de idiomas del `search-index.json` del
   repositorio y muestra la entrada del directorio terminada. Un estado
   te indica si la entrada está *Validado localmente* o *Pendiente; la
   CI validará*.
3. Envíala por uno de dos caminos:
    - **Copiar entrada** y **Abrir el directorio para proponer**: GitHub
      abre el archivo del directorio para editarlo; pega la entrada en
      el array y elige "Propose changes". GitHub crea el fork por ti. No
      hace falta ningún token.
    - **Crear solicitud de incorporación**: con un token de GitHub
      (Ajustes → Integraciones) la app abre ella misma el pull request y
      te muestra su enlace. Solo está disponible en la versión de
      navegador de la app; en la app de escritorio el botón sigue
      visible pero desactivado.

El pull request es visible públicamente en GitHub desde el momento en
que se crea. Un mantenedor lo revisa y lo fusiona si la CI del
directorio ha validado correctamente el commit fijado y la entrada es
adecuada.

---

## Valoraciones locales

Puedes dar **estrellas** a cada repo localmente. Esta valoración
es puramente privada y solo se guarda en tu dispositivo; te ayuda
a organizar tus propios orígenes. Las valoraciones a nivel de
comunidad también necesitan un servicio de backend compartido y
están aplazadas.

---

## Repositorios privados y de profesores

Un repo puede ser privado (por ejemplo, de un docente). Para ello
guardas por repo un **token de acceso personal**. El token se
mantiene localmente (localStorage) y, de forma deliberada, **no**
forma parte de la configuración exportable, para que no se incluya
accidentalmente al compartir los ajustes.

---

## Páginas relacionadas

- [Explorador de contenido](content-browser.md) - encontrar, filtrar y descargar conjuntos
- [Crear lecciones](../content-creation/overview.md) - aportar contenido propio
- [Copia de seguridad y restauración](backup.md) - los repos conectados y las invitaciones canjeadas viajan con la copia
