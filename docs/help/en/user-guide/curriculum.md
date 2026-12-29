# Curriculum

The Curriculum page is your structured learning material - the
"book" against which your sessions happen. It's an optional but
powerful layer on top of free-flowing AI sessions.

## What a curriculum is

A curriculum is a tree of **topics** plus a flat list of
**lessons**, all belonging to one learner. You can have
multiple curricula side by side ("Spanish grammar", "Spring
Boot for Java devs", "Lead guitar fundamentals").

- **Topics** form a tree - chapters and sub-chapters. Each
  topic has a title, optional description, and a parent
  reference. The "Add subtopic" button creates a child.
- **Lessons** are flat under the curriculum. Each has a title
  and a rich-text content body. Use them for written material:
  notes, summaries, exercise sheets.

## Creating a curriculum

Type a title and press **Create curriculum**. You can add a
description afterwards with **Add description**. If you have
several curricula, choose one under **Active curriculum**.

## The topic tree

The first card shows the topic tree. Click the triangle next to
a topic to open or close its subtopics.

- **Add root topic** adds a topic at the top level.
- **+** on a topic adds a subtopic to it.
- The pencil renames a topic.
- **Delete** (the ✕ on a topic) removes only this topic. Its
  subtopics stay and become top-level topics.

The tree is just metadata; topics don't have content of their
own. Content lives in lessons.

## Lessons

Below the tree is the lesson list. Each lesson shows its title
and its content; the pencil opens the editor.

The lesson editor is **TipTap rich text**:
bold / italic / underline / strike, headings (H1-H3), bullet
+ ordered + task lists, blockquote, inline code, fenced code
blocks with `lowlight` syntax highlighting across 11
languages (bash / css / html / java / javascript / json /
markdown / python / sql / typescript / yaml), links, text
alignment, highlight, undo / redo, character count. The
toolbar is mobile-friendly with horizontal scroll + 40px
touch targets.

Curriculum descriptions, session notes, and lesson content
all use the same editor. Markdown / PDF exports go through
`renderStoredContent` which walks the TipTap doc tree and
emits GFM Markdown; legacy plain-text content
passes through verbatim.

## How curricula connect to sessions

After the analysis of an imported chat, **Create curriculum**
makes a curriculum with one topic for each suggestion. You add
the lessons yourself.

The session AI does not (yet) auto-pull individual lesson
content into the system prompt - that's a deliberate hold
until the curriculum-AI integration shape settles.

## Per-storage-mode behaviour

Both ApiStorage and DexieStorage implement curriculum CRUD.
In Local mode the data lives in IndexedDB and survives
browser reloads as long as you don't clear site data. In
Server mode the data lives in the FastAPI backend's SQLite
database.

[How storage modes work](settings.md#storage-mode)
