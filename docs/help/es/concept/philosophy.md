# Filosofía

> El mejor método de aprendizaje es no tener un método fijo.

Esa es la tesis central de AdaptiveLearner. La mayoría de las
«aplicaciones de aprendizaje» eligen un solo enfoque - tarjetas de
memoria, clases en vídeo, rachas gamificadas - y suponen que todo el
mundo aprende igual. No es así.

## Por qué un solo método no basta

Temas distintos piden métodos distintos. Incluso el *mismo* tema, en
*distintas etapas de dominio*, pide métodos distintos:

- No abordas una regla gramatical nueva igual que cuando pules tu
  acento.
- No repasas para un examen importante igual que cuando exploras un tema
  por curiosidad.
- No te recuperas de un tropiezo igual que cuando mantienes una racha.

Quien puede cambiar de método con soltura aprende más rápido, retiene
más tiempo y se agota menos. El objetivo de AdaptiveLearner no es
encontrar tu Único Método Verdadero, sino hacer que cambiar de método
sea barato, natural y tenga una justificación pedagógica.

## Los seis métodos

Elegimos seis métodos que cubren los ejes principales de cómo aprenden
de verdad las personas:

| Método | Postura básica |
|---|---|
| Deductivo | La teoría primero: reglas, luego ejemplos |
| Inductivo | Los ejemplos primero: deducir reglas de los patrones |
| Basado en errores | Provocar errores y aprender de ellos |
| Dialógico | Intercambio en conversación, poca presión |
| Contextual | Escenarios del mundo real, práctica en situación |
| Adaptativo con IA | Dejar que la IA elija en cada turno |

Los cinco primeros son clásicos de la pedagogía. El sexto reconoce con
honestidad que la IA puede hacer algo que las personas no podían: elegir
un método *para cada intercambio* según lo que acabas de hacer.

[Los métodos en detalle](six-methods.md)

## El ciclo de siete pasos

Cada sesión recorre un ciclo de aprendizaje de 7 pasos: Entrada,
Intento, Error, Retroalimentación, Adaptación, Repetición, Integración.
La mayor parte del aprendizaje ocurre entre el Error y la
Retroalimentación (pasos 3-4): ahí está el verdadero trabajo cognitivo.
Los otros pasos existen para dar a los errores algo contra lo que chocar
y un lugar donde asentarse.

El ciclo no es una cinta transportadora. Los pasos se repiten, se saltan
o retroceden según si de verdad has entendido el material. La
arquitectura de IA de doble prompt (consulta
[El ciclo de siete pasos](seven-steps.md)) lo decide en cada ida y
vuelta.

## Git para el aprendizaje

Tomamos prestado el modelo mental de Git para seguir el progreso:

- **Commit** = la instantánea de una sesión (método, calificaciones,
  duración).
- **Diff** = la diferencia con la última sesión del mismo tema.
- **Branch** = un cambio de método (pasaste del deductivo al dialógico
  en la sesión 7).
- **History** = todo tu recorrido de aprendizaje, que se puede consultar
  y visualizar.

No usamos Git literalmente; usamos su disciplina de estados versionados,
recuperables y comparables. ChatGPT olvida tu conversación en cuanto
cierras la pestaña. AdaptiveLearner guarda una instantánea estructurada
de cada sesión, y así aparecen tendencias a lo largo de semanas y meses.

[Seguimiento](tracking.md)

## Los tres pilares

Tres categorías de herramientas externas acompañan a las sesiones de
AdaptiveLearner; no intentamos reinventarlas:

1. **Repetición espaciada** (Anki) - para retener a largo plazo reglas y
   correcciones de errores.
2. **Recuperación activa** (NotebookLM) - para construir conocimiento a
   partir de tus propias fuentes.
3. **Prompts de IA adaptativa** (Claude / ChatGPT / Gemini) - para
   explicaciones puntuales y preguntas flexibles.

La tarjeta de recomendaciones de herramientas del Panel ordena estas
cinco herramientas (junto con Excalidraw y Obsidian) según tu perfil,
para que veas en cuál apoyarte con tu forma actual de aprender.

[Herramientas](tools.md)

## Por qué importa

La serie de artículos de Medium *Von Theorie zur Praxis* es la base
intelectual. AdaptiveLearner es su traducción técnica: una herramienta
que convierte los argumentos de los artículos en una práctica diaria.
Los artículos explican POR QUÉ seis métodos, POR QUÉ siete pasos, POR
QUÉ cambiar de forma adaptativa. Esta app te da un lugar para hacerlo de
verdad.

No hace falta leer los artículos para usar la app. Pero si quieres
entender por qué la construimos así, esa es la fuente. Los enlaces están
en el README.
