# Curriculum

Die Curriculum-Seite ist dein strukturiertes Lernmaterial -
das "Buch", gegen das deine Sitzungen laufen. Eine optionale,
aber starke Schicht über den freien KI-Sitzungen.

## Was ein Curriculum ist

Ein Curriculum ist ein Baum aus **Themen** plus eine flache
Liste von **Lektionen**, alles einem Lernenden zugeordnet. Du
kannst mehrere Curricula nebeneinander führen ("Spanische
Grammatik", "Spring Boot für Java-Entwickler", "Solo-Gitarre").

- **Themen** bilden einen Baum - Kapitel und Unterkapitel.
  Jedes Thema hat einen Titel, optional eine Beschreibung und
  einen Eltern-Verweis. Der "Unterthema hinzufügen"-Button
  erzeugt ein Kind.
- **Lektionen** sind flach unter dem Curriculum. Jede hat
  einen Titel und einen Rich-Text-Inhalt. Nutze sie für
  schriftliches Material: Notizen, Zusammenfassungen,
  Aufgabenblätter.

## Curriculum anlegen

Gib einen Titel ein und klicke auf **Curriculum anlegen**. Eine
Beschreibung ergänzt du danach mit **Beschreibung hinzufügen**.
Hast du mehrere Curricula, wählst du eines unter **Aktives
Curriculum** aus.

## Der Themen-Baum

Die erste Karte zeigt den Themen-Baum. Ein Klick auf das Dreieck
neben einem Thema klappt seine Unterthemen auf oder zu.

- **Hauptthema hinzufügen** legt ein Thema auf der obersten Ebene
  an.
- **+** an einem Thema fügt ihm ein Unterthema hinzu.
- Der Stift benennt ein Thema um.
- **Löschen** (das ✕ an einem Thema) entfernt nur dieses Thema.
  Seine Unterthemen bleiben und werden zu Hauptthemen.

Der Baum ist reine Metadaten; Themen tragen keinen eigenen
Inhalt. Inhalt sitzt in Lektionen.

## Lektionen

Unter dem Baum steht die Lektionsliste. Jede Lektion zeigt ihren
Titel und ihren Inhalt; der Stift öffnet den Editor.

Der Editor ist **TipTap-Rich-Text**: fett /
kursiv / unterstrichen / durchgestrichen, Überschriften
(H1–H3), Aufzählungs- + Nummerierungs- + Aufgaben-Listen,
Blockquote, Inline-Code, Fenced Code-Blöcke mit `lowlight`-
Syntax-Highlighting für 11 Sprachen (bash / css / html /
java / javascript / json / markdown / python / sql /
typescript / yaml), Links, Textausrichtung, Highlight,
Undo / Redo, Zeichenzähler. Die Toolbar ist mobilfreundlich
mit horizontalem Scroll + 40-px-Touch-Zielen.

Curriculum-Beschreibungen, Sitzungsnotizen und Lektions-
Inhalte nutzen denselben Editor. Markdown- / PDF-Exporte
gehen durch `renderStoredContent`, das den TipTap-Doc-Baum
durchläuft und GFM-Markdown erzeugt; ältere Plain-Text-Inhalte
werden unverändert durchgereicht.

## Wie Curricula zu Sitzungen passen

Nach der Analyse eines importierten Chats legt **Curriculum
erstellen** ein Curriculum mit einem Thema je Vorschlag an. Die
Lektionen fügst du selbst hinzu.

Die Sitzungs-KI zieht (noch) keine einzelnen Lektions-Inhalte
in den System-Prompt - das ist ein bewusster Halt, bis sich
die Curriculum-KI-Integrations-Form gesetzt hat.

## Pro-Speichermodus-Verhalten

Sowohl ApiStorage als auch DexieStorage implementieren
Curriculum-CRUD. Im Lokal-Modus lebt das Curriculum in
IndexedDB und überlebt Browser-Reloads, solange du Site-Daten
nicht löschst. Im Server-Modus lebt es in der SQLite-Datenbank
des FastAPI-Backends.

[Wie Speichermodi funktionieren](settings.md)
