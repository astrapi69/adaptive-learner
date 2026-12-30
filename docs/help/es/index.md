# Adaptive Learner

**Aprende de la forma en que realmente aprendes.**

Adaptive Learner es un compañero de aprendizaje de código abierto
basado en un modelo de seis métodos respaldado por la investigación.
Haces una evaluación de 12 preguntas, la app descubre qué métodos te
convienen y luego unas sesiones con apoyo de IA te guían por un ciclo
de aprendizaje de siete pasos. La app adapta su forma de enseñar a
cómo aprendes de verdad. En desarrollo continuo: encontrarás la
versión actual en la [página de Releases](https://github.com/astrapi69/adaptive-learner/releases).

[Pruébalo ahora](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }
[GitHub](https://github.com/astrapi69/adaptive-learner){ .md-button }
[Resumen de funciones](features/overview.md){ .md-button }

---

## Qué lo hace diferente

### Seis métodos, no uno

La mayoría de las apps de aprendizaje eligen un solo enfoque -
tarjetas, vídeo, rachas gamificadas - y suponen que todo el mundo
aprende igual. Adaptive Learner trae seis métodos (deductivo,
inductivo, basado en errores, dialógico, contextual, adaptativo con
IA) y te ayuda a cambiar entre ellos a medida que avanzas.

[Los seis métodos →](concept/six-methods.md)

### Un ciclo de aprendizaje de siete pasos

Cada sesión recorre Entrada → Intento → Error → Comentarios →
Adaptar → Repetir → Integrar. Una IA de doble prompt evalúa en cada
turno si estás listo para avanzar, quedarte o retroceder. Nada de
cinta transportadora: un ritmo cognitivo real.

[El ciclo de siete pasos →](concept/seven-steps.md)

### Primero local, con IA

La app pública en línea es una PWA. Esta se ejecuta en **modo local**:
en tu navegador se almacenan, entre otras cosas, tu progreso, tus
estadísticas, tus ajustes y tus claves de API. La app de escritorio
tiene además un interruptor para el
[modo de almacenamiento](user-guide/settings.md#modo-de-almacenamiento).
Trae tu propia clave de IA. Instálala como PWA: funciona sin conexión
para las sesiones pasadas y el Panel.

[Primeros pasos →](user-guide/getting-started.md)

### Git para aprender

Las sesiones son commits. Las tendencias surgen a lo largo de las
semanas. Las rachas importan, pero no son lo esencial. Lo esencial son
los patrones: qué método funciona para qué tema, dónde inviertes tu
tiempo cognitivo, qué cambio de método desbloqueó el progreso.

[Seguimiento →](concept/tracking.md)

---

## Inicio rápido

1. **Abre la app en vivo** en
   [astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/).
2. **Elige tu idioma** e introduce tu **nombre y tema**.
3. **Empieza tu primera lección** desde la página Contenido, sin
   clave de IA.
4. **Opcional: haz la evaluación de 12 preguntas** (~2 minutos).
5. **Opcional: añade tu clave de API de IA** (Anthropic, OpenAI o
   Gemini; la app de escritorio ofrece además Perplexity) y empieza una
   sesión de IA desde el Panel.

[Guía completa de primeros pasos →](user-guide/getting-started.md)

---

## Documentación

- [**Guía de usuario**](user-guide/getting-started.md) - para quienes
  aprenden con la app.
- [**Concepto**](concept/philosophy.md) - el planteamiento
  pedagógico.
- [**Documentación para desarrolladores**](developer/architecture.md) -
  para colaboradores y autores de plugins.
- [**Referencia de la API**](api/overview.md) - para integradores.

---

## Estado

En desarrollo activo. La versión actual y sus novedades están en la
[página de Releases de GitHub](https://github.com/astrapi69/adaptive-learner/releases);
el historial completo está en
[changelog/releases](https://github.com/astrapi69/adaptive-learner/tree/main/changelog/releases).

- **Miles de pruebas automatizadas** en backend, plugins y frontend
  (Vitest), más una suite de Playwright con pruebas smoke y del modo
  Dexie como control de cada versión
- **11 idiomas de interfaz, todos completamente traducidos** (DE / EL /
  EN / ES / FR / HI / ID / JA / KO / PT / TR)
- **Plugins** para evaluación, sesión, seguimiento, herramientas,
  gamificación, anki, notebooklm, learning-repo, content-loader y
  misiones, más uno por proveedor de IA (Anthropic, OpenAI, Gemini,
  Perplexity)
- **Conjuntos de contenido incluidos** en varios idiomas de contenido y
  dominios; el explorador de conjuntos de la app muestra el inventario
  actual
- **Un único modelo de dominio SQLAlchemy**
  (`backend/app/models/__init__.py`), sincronizado tabla por tabla
  (`sync_service.ALL_SYNC_TABLES`)
- **2 modos de almacenamiento** (IndexedDB local / backend FastAPI),
  más la capa `secrets.yaml` del lanzador de escritorio
- **Licencia MIT**

Código fuente, issues y contribuciones:
[github.com/astrapi69/adaptive-learner](https://github.com/astrapi69/adaptive-learner).
