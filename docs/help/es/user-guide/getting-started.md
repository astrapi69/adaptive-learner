# Primeros pasos

Adaptive Learner es un compañero de aprendizaje basado en un
modelo de seis métodos respaldado por la investigación. Haces una
breve prueba que averigua qué métodos encajan contigo y luego
realizas sesiones de aprendizaje asistidas por IA a través de un
ciclo de siete pasos. La app aprende contigo y adapta cómo
enseña.

## Pruébalo ahora

La forma más rápida de conocer Adaptive Learner es la versión
pública en línea:

[**Abrir la app**](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }

Esta se ejecuta en **modo local**: en tu navegador se almacenan,
entre otras cosas, tu progreso, tus estadísticas, tus ajustes y tus
claves de API. Otros reciben partes de ellos solo cuando las
necesita una función, por ejemplo GitHub, cuando la app, al
iniciarse, pregunta por sí sola si hay contenidos nuevos. También
son un ejemplo las llamadas de IA: van directamente desde tu
navegador a tu proveedor de IA, como Anthropic, OpenAI o Google
Gemini, con tu propia clave de API y sin pasar por un servidor del
operador. La [política de privacidad](../legal/privacy.md)
describe qué datos van a quién en estos casos, incluida tu
dirección IP.

## Instalar como aplicación web progresiva

Adaptive Learner se puede instalar, y la forma de hacerlo depende de tu
plataforma:

- **Android y escritorio (Chrome / Edge):** el navegador ofrece la
  instalación, y la app lo convierte en un banner discreto que puedes
  cerrar, **"Añadir a la pantalla de inicio"** (si lo cierras, vuelve a
  ofrecerse a los 7 días). También puedes instalarla en cualquier
  momento desde **Ajustes > General > Instalar aplicación**.
- **iPhone / iPad (Safari):** iOS no ofrece la instalación de forma
  automática, así que Adaptive Learner muestra en su lugar un pequeño
  aviso: toca el botón **Compartir** y luego **"Añadir a pantalla de
  inicio"**. El aviso aparece solo en Safari para iOS y solo mientras la
  app no esté instalada; una vez instalada, no vuelve a mostrarse.

En ambos casos, Adaptive Learner se convierte en una **app
independiente** en tu teléfono o escritorio, que puedes iniciar sin una
pestaña del navegador. (Cuando ya se ejecuta como app instalada, no
aparece ninguno de los avisos de instalación.)

La app funciona sin conexión para el Panel y las sesiones
pasadas. Las nuevas sesiones de IA necesitan internet, porque el
proveedor de IA reside fuera del navegador.

## Qué necesitas

- **Un navegador moderno** (Chrome 100+, Firefox 100+, Safari
  17+, Edge 100+). La app usa IndexedDB, service workers y
  JavaScript moderno.
- **Opcional: una clave de API de IA.** Las lecciones funcionan sin
  ella. Solo necesitas una clave para funciones de IA como la sesión con
  tutor: Anthropic, OpenAI o Google Gemini en la versión de navegador; la
  app de escritorio ofrece además Perplexity. Consulta
  [Ajustes](settings.md) para la configuración de claves.

## Los primeros cinco minutos

1. **Abre la app** y elige el idioma. Los 11 idiomas de la interfaz
   están completamente traducidos (DE, EL, EN, ES, FR, HI, ID, JA,
   KO, PT, TR).
2. **Onboarding: solo nombre + tema.** El inicio rápido solo
   requiere estos dos campos; todo lo demás toma valores
   predeterminados. Después puedes elegir "Empezar ya" o,
   de forma opcional, configurar tu perfil con más detalle en el
   asistente. Consulta [Onboarding](onboarding.md).
3. **Inicia tu primera lección** - la vía más rápida sin clave de
   IA: abre el
   [explorador de contenido](../features/content-browser.md) en
   `/content`, elige un conjunto de lecciones e inicia una
   lección. Lees una breve teoría y haces ejercicios; al final ves
   tu resultado con estrellas. Consulta
   [Lecciones y repasos](lessons.md). **Consejo:** el mejor punto de
   partida es el conjunto incluido
   **"Adaptive Learner - App-Tutorial"**, que te enseña la app
   directamente en forma de lecciones. Consulta
   [Tutorial de la app](app-tutorial.md).
4. **Opcional: sesiones de IA.** Si en cambio prefieres la
   conversación de aprendizaje guiada de seis métodos, guarda una
   **clave de API** (Ajustes o
   `~/.config/adaptive_learner/secrets.yaml`), haz la
   [prueba de tipo de aprendizaje](assessment.md) opcional e
   inicia una [sesión de aprendizaje](learning-session.md).
5. **Asegura tu resultado.** En el resumen de la lección, abre
   **Evaluación detallada** para copiar el resultado como Markdown o
   guardarlo como archivo, y crea una
   [copia de seguridad](../features/backup.md) en **Ajustes > Datos**.

## Trae tu propia clave de IA

Adaptive Learner funciona con **tu propia clave (BYOK)**. Mientras no
hay ninguna clave configurada, el Panel muestra la tarjeta **"Activa la
ayuda de IA (opcional)"**; su botón **"Conectar ahora"** lleva a los
ajustes de IA. Añade una clave de Claude, OpenAI o Gemini para desbloquear las
funciones con IA (sesión con tutor, análisis de chats, generación de
ejercicios). Tus claves se guardan **localmente** en tu dispositivo.

## Cómo continuar

- [Tutorial de la app](app-tutorial.md) - practica la app dentro de la app (sin clave de IA)
- [Lecciones y repasos](lessons.md) - el flujo de la lección en detalle
- [Explorador de contenido](../features/content-browser.md) - encontrar y filtrar lecciones
- [Varios repositorios de contenido](../features/content-repos.md) - conectar tus propios orígenes de contenido
- [Copia de seguridad y restauración](../features/backup.md)
- [Entender tu Panel](dashboard.md) - progreso, racha, XP, insignias
- [FAQ - preguntas frecuentes](faq.md)
- [La idea pedagógica detrás de la app](../concept/philosophy.md)
