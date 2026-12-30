# KI-Inhaltsprüfung

Adaptive Learner kann einen heruntergeladenen Lektionssatz
**optional von einer KI prüfen** lassen (EXP-033). Die KI
durchsucht die Karten des Satzes auf Übersetzungs-, Grammatik-
und Niveau-Probleme und meldet, was ihr auffällt - sie blockiert
nichts, sie berät nur. Davon getrennt zeigen Repositories eine
**Trust-Stufe**, die du auf einen Blick einschätzen kannst.

<!-- TODO: Screenshot - Content Browser, Satzkarte mit Button „Mit KI prüfen" + Badge „KI-geprüft" -->

---

## Trust-Stufen von Repositories

Unter **Inhalte > Meine Inhalte** trägt in der Kachelansicht ein Satz
aus einem Repository, das du verbunden hast, ein Badge mit seinem
Vertrauen. Eine Stufennummer nennt das Badge nicht. Es sagt etwas über
die **Herkunft**, nicht über die inhaltliche Qualität:

- **Nicht verifiziert** (Trust 0). Ein neu verbundenes Repo, dessen
  automatische Prüfung (noch) nicht bestanden ist.
- **Validiert** (Trust 1). Das Repo enthält mindestens eine Lektion und
  keinen ausführbaren Code. Die Prüfung läuft bei jeder Synchronisierung
  erneut.
- **Offiziell** (Trust 3). Ein kuratiertes Repo aus der offiziellen
  Empfehlungsliste.
- **Privat**. Ein Repo, das du mit eigenem Zugriffstoken hinzugefügt
  hast.

Sätze aus dem offiziellen Repository tragen kein solches Badge, nur
**Mitgeliefert** oder **GitHub**.

Gemeinschafts-Bewertungen (Trust 2) und ein zentraler Index sind
noch nicht umgesetzt.

---

## Voraussetzungen für die KI-Prüfung

Die KI-Prüfung ruft einen KI-Anbieter direkt aus dem Browser auf.
Du brauchst dafür:

- einen **gespeicherten API-Schlüssel** (Einstellungen > KI)
  für einen der Anbieter (Anthropic, OpenAI oder
  Gemini);
- den **Browser-Modus** (Dexie) - die Prüfung läuft
  browser-direkt;
- einen **heruntergeladenen Satz** (die Prüfung arbeitet auf den
  lokal gespeicherten Karten).

Ohne Schlüssel ist der Button sichtbar, aber deaktiviert; sein Tooltip
sagt, dass du einen Provider in den Einstellungen konfigurieren musst.

**Was gesendet wird:** Die Prüfung schickt deinem KI-Anbieter die
Karten des Sets (je Karte ihre Kennung, Vorderseite, Rückseite und
Notizen) sowie Ausgangssprache, Zielsprache und Niveau des Sets; dein
Profil und dein Lernfortschritt gehören nicht dazu. Außerdem erhält
dein KI-Anbieter, wie bei jeder KI-Anfrage, unter anderem deine
IP-Adresse und deinen API-Schlüssel. Der Dialog sagt das vor dem Start
und verlinkt die [Datenschutzerklärung](../legal/privacy.md).

> **Kosten:** Die Prüfung verbraucht Tokens deines eigenen
> Anbieterkontos und wird nach dessen Preisliste abgerechnet. Vor
> dem Start zeigt der Dialog eine **Kostenschätzung**, die du
> bestätigen musst.

---

## Einen Satz prüfen - Schritt für Schritt

1. Öffne **Inhalte > Meine Inhalte** und wechsle in die
   **Kachelansicht**; die Listenansicht hat keinen Prüf-Knopf.
2. Klicke bei einem heruntergeladenen Satz auf **„Mit KI prüfen"**.
3. Der Dialog zeigt eine **Kostenschätzung**. Bestätige sie, um
   den Lauf zu starten.
4. Die Karten werden **gebündelt** geprüft; eine Fortschritts-
   anzeige läuft mit, und du kannst jederzeit **abbrechen**.
5. Am Ende erscheint ein **Bericht pro Karte**: nur Karten mit
   einem Befund werden aufgelistet, jeweils mit der betroffenen
   Lektion und dem Hinweis der KI.

Zwischen zwei Läufen liegt eine kurze **Wartezeit** (rund eine
Minute), damit nicht versehentlich mehrfach abgerechnet wird.

---

## Vorschläge übernehmen (eigene Sätze)

Eigene Sätze prüfst du unter **Inhalte > Importieren**, in **Meine
Lektionen**: Jedes Set trägt dort denselben Knopf **Mit KI prüfen**. Bei
einem Satz, den du selbst angelegt hast, trägt der Bericht den Knopf
**Vorschläge übernehmen**. Er öffnet eine Tabelle mit einer Zeile je
Vorschlag, der ein Kartenfeld (Vorderseite, Rückseite, Notizen)
betrifft: Lektion, Karte, Feld, der aktuelle Wert und der vorgeschlagene
Wert. Jede Zeile ist angehakt; hake ab, was eine Erklärung statt eines
Werts ist. Hinweise ohne übernehmbaren Wert werden nur gezählt und nie
geschrieben. Der Bestätigen-Knopf nennt die Zahl der Felder und Karten,
die er ändert.

Geschrieben wird über denselben Pfad wie im Editor: der ganze Satz mit
allen Lektionen, Titel, Sprachen, Niveau und Beschreibung bleiben, die
Karten-Ids ändern sich nicht, dein Lernfortschritt bleibt erhalten. Die
vorherigen Werte werden gesichert, **Letzte Übernahme rückgängig machen**
stellt sie wieder her. Nach einer Übernahme ist der gespeicherte Bericht
veraltet und wird verworfen; prüfe den Satz erneut, wenn du ein frisches
Ergebnis willst. Für heruntergeladene Sätze ist der Knopf deaktiviert,
mit dem Hinweis, dass er nur für eigene Lektionen gilt.

## Bericht, Cache und das „KI-geprüft"-Badge

- **Zwischengespeichert.** Der Bericht wird lokal (IndexedDB)
  gespeichert und beim nächsten Öffnen wieder angezeigt, ohne erneut zu
  bezahlen. Er trägt einen Inhalts-Hash + eine Signatur, sodass ein
  veränderter Satz eine neue Prüfung nahelegt.
- **Exportierbar.** Du kannst den Bericht als **Markdown**
  herunterladen - praktisch, um ihn in eine Lektion-Überarbeitung oder
  ein Issue einzufügen.
- **Badge.** Ein geprüfter Satz zeigt in der Kachelansicht ein
  **„KI-geprüft"**-Badge, damit du siehst, dass eine Prüfung vorliegt.

Die KI ist **beratend**: Sie hebt mögliche Probleme hervor, verhindert
aber nie, dass du einen Satz lernst, bearbeitest oder teilst. Die
Entscheidung bleibt bei dir.

---

Mehr zur Funktionsweise hinter den Kulissen steht in der
Entwickler-Dokumentation unter
[KI-Integration](../developer/ai-integration.md).
