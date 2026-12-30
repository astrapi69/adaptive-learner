# AI exercise generation

A lesson made only of theory (no exercises) can be turned into a
practiceable lesson by having the AI **generate exercises** from its
text. This is the EXP-036 pipeline. It needs an AI key configured
(Settings → AI); without one, a click on the button tells you so.

<!-- TODO: Screenshot - the "Generate exercises" button on a theory-only lesson -->

---

## The pipeline

Generation is not a single AI call - it is a
**generate → quality-gate → balance → feedback** pipeline:

1. **Generate.** A generation prompt asks the model for exercises
   across the supported types; a defensive JSON parser tolerates
   the usual model formatting quirks.
2. **Quality gate.** A deterministic gate rejects exercises that
   are malformed, trivial, or duplicate existing ones - before you
   ever see them.
3. **Balance.** The set of generated exercises is balanced across
   exercise types so a lesson is not all of one shape.
4. **Regenerate with feedback.** If the result is not right, you can
   regenerate up to three times. **Why regenerate?** lets you say what
   the next attempt should do better.

---

## Per-lesson and per-set

- **Single lesson:** the button **Generate exercises** appears on the
  page of an analyzed imported chat, as long as the lesson has theory
  but no exercises.
- **Whole set:** the button **Generate for all lessons** under **My
  Lessons** fills in exercises across every theory-only lesson of one of
  your own sets in one run. It shows an estimate of the tokens first and
  starts only after you confirm.

---

## Quality and trust

Because the quality gate is deterministic, generated exercises
meet the same minimum bar as authored ones (enough exercises,
more than one type, no empty cards). Generation augments authored
content - it never silently overwrites your existing exercises.

For checking *existing* content quality (authored or generated),
see [AI content check](../user-guide/ai-validation.md).

---

## Related pages

- [AI content check](../user-guide/ai-validation.md) - set-wide quality checks
- [Creating lessons](../content-creation/overview.md) - build lessons yourself
- [Lessons and reviews](../user-guide/lessons.md) - the exercise types
