# Progress

The Progress page is the detailed view of your learning data, split
into three tabs:

- **Overview** - your sessions with the AI: charts and the session
  history.
- **Statistics** - your lessons and reviews: time, accuracy, weak spots.
- **My paths** - your curricula, see [Curriculum](curriculum.md).

## Overview: your sessions

This tab shows learning sessions with the AI, not lessons. As long as
you have not finished a session, its sections are empty.

1. **Understanding and stress over time** - a line chart of the two
   ratings you give at the end of each session.
2. **Method distribution** - a bar chart with the number of sessions per
   method.
3. **AI step-evaluation insights** - see the next section.
4. **Session history** - one row per finished session, newest first:
   date, method, understanding, stress and duration. Your session note
   stands below the row, formatted as you wrote it.

Below them, **Study materials (NotebookLM-ready)** makes study questions
and a study guide from your sessions and packs them for NotebookLM.

### AI step-evaluation insights

During a session the AI judges after your answers whether you are ready
for the next step. This section sums that up:

- **Avg AI confidence** - how sure the AI was of its judgement.
- **Times AI said 'not ready yet'** - how often you stayed on the same
  step. That is normal when the material is dense.
- **Step advances** - how often you moved on.
- **Backward transitions** - how often the AI took you back a step. It
  is shown only if it has happened.
- **Most time on** - the step you spent the most time on. Lots of time
  on step 3 (Error) can mean that the material has many pitfalls; lots
  of time on step 1 (Input), that you are reading dense material slowly.

## Statistics: your lessons and reviews

At the top stand **Learning time**, **Completed lessons**, **Average
accuracy** and **Current streak**. Below them:

- **Remembered at due reviews** - see the next section.
- **Areas to improve** - what you get wrong most often, with your last
  answer. **Practice** opens a review of that set.
- **Activity (last 90 days)** - how many lessons you completed on each
  day.
- **Progress by language pair** - how much of your downloaded sets you
  have completed, per language pair and level.

### Remembered at due reviews

This card shows whether you still know something when its
review falls due:

- **Remembered at due reviews** - the share of due answers that were
  correct without a hint, for example "18 of 24 due answers correct".
- **Remembered answers per hour of learning** - the same answers divided
  by the time you spent in lessons and reviews. It shows what your
  learning time brings, not only how much time it took.

Every answer to a due review counts, also the one after a mistake. Until
the first due review is answered, the card shows an approximation from
your earlier answers, or says that there is none yet. The note below the
figure tells you which of the two you see.

## Exports

Three export types via Settings > Data > Backup and export >
Export, all identical in
shape across storage modes:

- **Progress Report (full journey)** - your method profile, your
  projects with averages, method distribution and method switches, and
  the recent sessions, as Markdown or PDF.
- **Session Detail** - a single session's transcript +
  rating + step evaluations.
- **Curriculum Overview** - the topic tree + lesson summaries
  for a single curriculum.

The reports are written in your UI language, in every language the
app offers.

PDF opens your browser's print dialog; choose "Save as PDF" there.

## Privacy reminder

In Local mode the Progress page reads from IndexedDB and
shows you what you've persisted in this browser. In Server
mode it reads from the FastAPI backend's SQLite database.
Either way, nothing here is ever sent to a third-party
analytics service.
