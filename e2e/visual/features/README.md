# Feature-Screenshots

Automatisiert generierte Screenshots aller UI-Features. Default-Theme (dark),
Deutsch. Sie dienen doppelt: Pixel-Diff-Regression UND Doku-Galerie.
Ergaenzend zur themen-/flaechen-orientierten Theme-Regression unter `../`
(`theme-regression.spec.ts`, `critical-surfaces.spec.ts`) — diese hier ist
nach **Feature** organisiert.

## Layout

```
e2e/visual/features/
  <feature-name>/
    <shot>.png            Desktop, 1280×720
    <shot>.mobile.png     Mobile,  375×812
    <shot>.landscape.png  iPhone-Landscape, 812×375 (opt-in, #1410)
```

- **Ordner + Dateien sind kebab-case.** Ein Ordner pro Feature, ein PNG pro
  erfassbarem Zustand.
- **Default-Theme: `dark`**, Sprache Deutsch, realistische Testdaten (keine
  "Test-1" Titel). Theme wird client-seitig ueber den echten
  `adaptive-learner.theme` localStorage-Key gesetzt (siehe `../helpers.ts`).
- **Viewports:** Desktop `1280×720` (`<shot>.png`) + Mobile `375×812`
  (`<shot>.mobile.png`). Eine desktop-verankerte Flaeche (z.B. ein Dialog) wird
  via `desktopOnly: true` in der `FEATURES`-Map nur als Desktop erfasst.
  Flaechen mit einer unteren Aktions-Leiste (Aufgaben-Modus) erhalten via
  `landscape: true` zusaetzlich eine iPhone-Landscape-Baseline `812×375`
  (`<shot>.landscape.png`, #1410).

## Source of truth

`../../scripts/capture-feature-screenshots.ts` — die `FEATURES`-Map paart jeden
Screenshot-`path` (`<feature>/<shot>`) mit einem `setup(page)`, das den
**Dexie-Preview-Build** (kein Backend, die GH-Pages-Form) in den zu erfassenden
Zustand bringt. Ein `setup`, das seinen Zustand nicht deterministisch erreicht,
gibt `false` zurueck und der Shot wird uebersprungen statt eine sinnlose
Baseline zu committen.

## Katalog

| Feature | Desktop | Mobile | Stand |
|---------|---------|--------|-------|
| Wiederholungssitzung auf der Runner-Hülle - Sitzungskopf (Zurück, Titel, Element-Untertitel), geteilter Fortschrittsbalken, Lektions-Fuß mit Chevron-Zurück und Haken-Prüfen (EXP-052 Scheibe 1, #3169); auf dem Telefon stehen Titel und Untertitel im aufklappbaren "Optionen"-Bereich des kompakten Kopfs (#4098) | `review-session/schritt.png` | `review-session/schritt.mobile.png` | #3169 |
| Wiederholungssitzung - Zusammenfassung über den Summary-Einschub der Hülle: Auswertung, SRS-Hinweis, Wiederkomm-Zeile; der Fuß behält Zurück als gesperrten Rückblick (#3169); auf dem Telefon stehen Titel und Untertitel im aufklappbaren "Optionen"-Bereich des kompakten Kopfs (#4098) | `review-session/zusammenfassung.png` | `review-session/zusammenfassung.mobile.png` | #3169 |
| Zufallsmodus auf der Runner-Hülle - Sitzungskopf mit "n Fragen aus m Lektionen gemischt", geteilter Fortschrittsbalken, Lektions-Fuß mit Zurück und Haken-Prüfen (EXP-052 Scheibe 2, #3169); auf dem Telefon stehen Titel und Untertitel im aufklappbaren "Optionen"-Bereich des kompakten Kopfs (#4098) | `shuffle-session/schritt.png` | `shuffle-session/schritt.mobile.png` | #3169 |
| Endlosmodus auf der Runner-Hülle - Statuszeile (Zeit, Karten, Trefferquote) als reine Anzeige im Fortschrittsbereich, Fuß mit Pause und Beenden, ohne Zurück (EXP-052 Scheibe 2, Befund 2, #3169) | `endless-session/statuszeile.png` | `endless-session/statuszeile.mobile.png` | #3169 |
| Adaptive Lektion - erster Bildschirm: die aus der Quell-Lektion übernommene Theorieseite mit ihrem Inhalt, darüber Transparenzblock und Fortschrittsbalken "Schritt 1 von N", Fuß mit Zurück und Weiter ohne Prüfen (#3224) | `adaptive-lesson/theorie.png` | `adaptive-lesson/theorie.mobile.png` | #3224 |
| Adaptive Lektion auf der Runner-Hülle - Transparenzblock (Fokus und Zahl der aktiven Fehler) unter dem Titel als Kopf-Einschub, geteilter Fortschrittsbalken, Lektions-Fuß mit Zurück und Haken-Prüfen, auf der ersten Aufgabe ein Weiter nach der Theorieseite (EXP-052 Scheibe 3, #3169, #3224) | `adaptive-lesson/transparenz.png` | `adaptive-lesson/transparenz.mobile.png` | #3169 |
| Fehler wiederholen - Zusammenfassung über den Summary-Einschub der Hülle im Zustand "noch Fehler": Punktzahl, "Nochmal?" und "Zurück zur Lektion"; der Fuß behält Zurück als gesperrten Rückblick (EXP-052 Scheibe 3, #3169) | `error-replay/zusammenfassung.png` | `error-replay/zusammenfassung.mobile.png` | #3169 |
| Lernpfad-Set - "Alles wiederholen" mit Bestätigung: nennt Punktzahl, Sterne und Lernzeit der Lektionen, den bisherigen Schnitt, und dass die Fehler als Verlauf sowie XP und Abzeichen bleiben (#3171) | `reset-set-results/dialog.png` | `reset-set-results/dialog.mobile.png` | #3171 |
| Daten-Tab - Bereichsleiste über den sechs Bereichen, Deep-Link `?tab=data&section=backup`, Chip "Sichern und Exportieren" aktiv; am Telefon klebt die Leiste nicht (erst ab `md`), der Shot zeigt dort den angesprungenen Bereich (#3122) | `data-subnav/settings.png` | `data-subnav/settings.mobile.png` | #3122 |
| Sicherung erstellen - Option "Heruntergeladene Inhalte einschließen" unter den Schaltflächen, aus (die Voreinstellung): heruntergeladene Sets gehen als Verweis in die Sicherung (#4145) | `backup-export/include-content.png` | `backup-export/include-content.mobile.png` | #4145 |
| Wiederherstellen - Bestätigungsbereich nach der Auswahl einer Sicherung: Wahl "Zusammenführen" (vorausgewählt) oder "Auf die Sicherung zurücksetzen" über der Vergleichstabelle (#3787) | `backup-restore/mode-choice.png` | `backup-restore/mode-choice.mobile.png` | #3787 |
| Wiederherstellen - Rückfrage vor dem Zurücksetzen: was entfernt wird, dass die KI-Schlüssel bleiben und dass sich alle Profile die Sets teilen (#3787) | `backup-restore/reset-confirm.png` | `backup-restore/reset-confirm.mobile.png` | #3787 |
| Lernen-Tab - Karte "Interaktion" mit dem Schalter "Bildschirm in Lektionen anlassen" (Standard an) (#3358) | `keep-screen-on/settings.png` | `keep-screen-on/settings.mobile.png` | #3358 |
| Kurzer Set-Link für ein Set aus einem noch nicht hinzugefügten Register-Repository - Karte mit Titel, Niveau, Lektionsanzahl, "Aus dem Repository KI", Hinweis aufs Hinzufügen und "Hinzufügen & starten" (#3819) | `set-short-link/register-set.png` | `set-short-link/register-set.mobile.png` | #3819 |
| Set teilen - Dialog mit dem kurzen Link `…/content/set/<id>` für ein offizielles Set und dem Hinweis, dass er gültig bleibt, solange das Set seine Kennung behält (#3819) | `set-short-link/teilen-kurzlink.png` | `set-short-link/teilen-kurzlink.mobile.png` | #3819 |
| Lektion ohne Lernprofil - Hinweis "Lege ein Lernprofil an, um deinen Fortschritt zu speichern" mit dem Link "Lernprofil anlegen" (#3364) | `lesson-no-profile/hinweis.png` | `lesson-no-profile/hinweis.mobile.png` | #3364 |
| Lektion fortsetzen - "Neu starten" fragt zuerst nach ("Von vorne beginnen?", Zurück zu den Optionen / Neu starten) (#3361) | `lesson-resume/neu-starten-rueckfrage.png` | `lesson-resume/neu-starten-rueckfrage.mobile.png` | #3361 |
| Teilen-Assistent Schritt 1 - Wissens-Set (gleiche Sprache oder Wissensdomain) mit "Kein Niveau (kein Sprachkurs)" in der Niveau-Auswahl, kein Fehler, "Weiter" aktiv (#3356) | `share-wizard/kein-niveau.png` | `share-wizard/kein-niveau.mobile.png` | #3356 <!-- shot-pending: new level choice for a knowledge set in the share wizard; needs a FEATURES entry that seeds a knowledge user set, then the next release render brings it --> |
| Ausführliche Lektions-Auswertung - Set-Auswertung dieser Lektion (Kennzahlen, Fehler nach Aufgabentyp, Schwachstellen, Fehler trainieren) unter dem Umschalter der Zusammenfassung (#3124) | `lesson-review/summary.png` | `lesson-review/summary.mobile.png` | #3124 |
| Kopfzeile mit Abzeichen - fällige Wiederholungen + XP neben Menü-Knopf und Logo; unter 1536 px zeigt das Abzeichen nur die Zahl (das Wort steht im Tooltip), am Telefon bricht die Gruppe rechtsbündig um (#3123, #3339) | `nav-badges/dashboard.png` | `nav-badges/dashboard.mobile.png` | #3123 |
| Über-Tab - Karte "Lizenz & Ressourcen" mit den Zeilen "Impressum" und "Datenschutzerklärung", Ziel Docs-Site in der UI-Sprache (#3113) | `legal/settings-about.png` | `legal/settings-about.mobile.png` | #3113 |
| App-Startseite - Zeile "Impressum · Datenschutzerklärung" unter dem Dokumentationslink (#3113) | `legal/landing.png` | `legal/landing.mobile.png` | #3113 |
| Lernen-Tab - Gamification-Karte als letzte Karte im Bereich "Motivation und Routine", hinter einer Trennlinie (#2962) | `gamification-card/settings.png` | `gamification-card/settings.mobile.png` | #2962 |
| Plugins-Tab - Karte "Installierte Plugins" mit dem PluginForge-Lebenszyklus je Plugin; im Browser-Build der Desktop-only-Hinweis (#3055) | `plugin-lifecycle/settings.png` | `plugin-lifecycle/settings.mobile.png` | #3055 |
| Meine Inhalte, Listenansicht - Set mit ausstehender Aktualisierung: Marker "Aktualisierung verfügbar" und Download-Icon-Knopf der Zeile, auf dem Telefon als eigene Zeile unter dem Titel (#3081, #3092; Upstream per page.route auf 1.1.0 gehoben) | `content-updates/listenansicht-aktualisierung.png` | `content-updates/listenansicht-aktualisierung.mobile.png` | #3081 |
| Meine Inhalte - Kopfzeilen-"Aktualisieren" hält ein Breaking-Update zurück: der Toast nennt das Set und bleibt stehen (#3081, #2128) | `content-updates/zurueckgehalten-toast.png` | `content-updates/zurueckgehalten-toast.mobile.png` | #3081 |
| KI-Prüfung - Knopf "Mit KI prüfen" auf jeder eigenen Set-Zeile unter Inhalte > Meine Inhalte, ohne Schlüssel deaktiviert mit Begründung (AIV-07, #3060) | `ai-check/eigenes-set-pruefen.png` | `ai-check/eigenes-set-pruefen.mobile.png` | #3060 |
| KI-Prüfung - Bestätigungsschritt: unter der Kostenschätzung der Hinweis, was gesendet wird (die Karten des Sets mit Kennung, Vorderseite, Rückseite und Notizen, dazu Ausgangssprache, Zielsprache und Niveau, weder Profil noch Lernfortschritt, außerdem unter anderem IP-Adresse und API-Schlüssel), mit dem Link "Datenschutzerklärung" (#3812) | `ai-check/datenschutz-hinweis.png` | `ai-check/datenschutz-hinweis.mobile.png` | #3812 |
| KI-Prüfung - Schritt "Vorschläge übernehmen": Tabelle mit aktuellem und vorgeschlagenem Wert je Kartenfeld, abhakbar, Zähler der manuellen Hinweise (AIV-07, #3060; Anbieter per page.route gemockt) | `ai-check/vorschlaege-uebernehmen.png` | `ai-check/vorschlaege-uebernehmen.mobile.png` | #3060 |
| Lernen-Tab - Bereichsleiste über den fünf Bereichen, Deep-Link `?tab=learning&section=review`, Chip "Nach der Lektion" aktiv (#2961) | `learning-subnav/settings.png` | `learning-subnav/settings.mobile.png` | #2961 |
| Lernen-Tab - fünf Bereiche "Grundlagen / In der Lektion / Vorlesen und Diktieren / Nach der Lektion / Motivation und Routine", Verteilte Wiederholung in der Wiederholungs-Karte (#2956) | `learning-clusters/settings.png` | `learning-clusters/settings.mobile.png` | #2956 |
| Daten-Tab - Bereich "Aufräumen" mit der Karte "Pausierte Lektionen auf dem Dashboard" (#2955, #3360; "Maximale Lektionsgröße" liegt seit #3129 unter "Offline-Inhalte") | `data-housekeeping/settings.png` | `data-housekeeping/settings.mobile.png` | #2955 |
| KI-Anbieter — Perplexity in der Übersicht, "Nur Desktop" (#2512) | `ai-providers/configured-with-perplexity.png` | `ai-providers/configured-with-perplexity.mobile.png` | #2514 |
| KI-Schlüssel-Tresor — Export + Cross-App-Import (#2512) | `ai-providers/key-vault-import.png` | `ai-providers/key-vault-import.mobile.png` | #2514 |
| Landeseite (statisch, DE) | `landing-page/de.png` | `landing-page/de.mobile.png` | #2409 |
| Landeseite (statisch, EN) | `landing-page/en.png` | `landing-page/en.mobile.png` | #2409 |
| Dashboard Tabs — Übersicht | `dashboard-tabs/uebersicht.png` | `dashboard-tabs/uebersicht.mobile.png` | v2.1.0 |
| Dashboard Tabs — Aktivität | `dashboard-tabs/aktivitaet.png` | `dashboard-tabs/aktivitaet.mobile.png` | v2.1.0 |
| Dashboard Tabs — Missionen | `dashboard-tabs/missionen.png` | `dashboard-tabs/missionen.mobile.png` | v2.1.0 |
| Dashboard — KI-Einladung ohne Schlüssel (#1417) | `dashboard-tabs/ki-einladung.png` | `dashboard-tabs/ki-einladung.mobile.png` | v2.1.0 |
| Content Hub — Entdecken | `content-hub/entdecken.png` | `content-hub/entdecken.mobile.png` | v2.1.0 |
| Content Hub — Meine Inhalte | `content-hub/meine-inhalte.png` | `content-hub/meine-inhalte.mobile.png` | v1.99.0 |
| Content Hub — Meine Inhalte, Status-Filter offen (#1386) | `content-hub/meine-inhalte-filter-open.png` | `content-hub/meine-inhalte-filter-open.mobile.png` | v1.99.0 |
| Content Hub — Meine Inhalte, Liste mit Langtitel (#1392) | `content-hub/meine-inhalte-liste-langtitel.png` | `content-hub/meine-inhalte-liste-langtitel.mobile.png` | v1.99.0 |
| Content Hub — Import | `content-hub/import.png` | `content-hub/import.mobile.png` | v1.94.1 |
| Content Hub - Anki-Stapel importieren: Dialog mit gelesenem Beispielstapel, "Karten: 14 · Lektionen: 2", Hinweis auf die Notiz mit Ton und auf die gesperrte Community-Freigabe, darunter Titel, Sprachen und Niveau (#4253) | `content-hub/anki-import.png` | `content-hub/anki-import.mobile.png` | #4253 <!-- shot-pending: rendered at the next release --> |
| Progress Hub — Übersicht | `progress-hub/uebersicht.png` | `progress-hub/uebersicht.mobile.png` | v1.94.1 |
| Progress Hub — Statistik | `progress-hub/statistik.png` | `progress-hub/statistik.mobile.png` | v1.94.1 |
| Progress Hub — Meine Pfade | `progress-hub/meine-pfade.png` | `progress-hub/meine-pfade.mobile.png` | v1.94.1 |
| Matching — Paarung (+ Landscape `matching-pairing.landscape.png`, #1410) | `matching-animation/matching-pairing.png` | `matching-animation/matching-pairing.mobile.png` | v2.1.0 |
| Matching — Auflösung | `matching-animation/matching-resolved.png` | `matching-animation/matching-resolved.mobile.png` | v2.1.0 |
| Lektions-Assistent - Antwortform eines Lückentexts: Eintippen, Option auswählen oder Wortbank, darunter die falschen Antworten (#3927) | `cloze-word-bank/antwortform-im-assistenten.png` | `cloze-word-bank/antwortform-im-assistenten.mobile.png` | #3927 |
| Lückentext mit Wortbank - Muster-Drill: Beispielsätze, darunter der Satz mit der ersten Lücke gefüllt und die Wortbank, das benutzte Wort blass; Fixture `e2e/fixtures/cloze-tiles.lesson.json` (#3927) | `cloze-word-bank/muster-drill.png` | `cloze-word-bank/muster-drill.mobile.png` | #3927 |
| Matching - langes Wort in der Kachel: die rechte Kachel „kleinste bedeutungsunterscheidende Lauteinheit" (alc-psychology, Sprachebenen) bleibt bei 375px zweizeilig innerhalb des Kachelrahmens; Fixture `e2e/fixtures/matching-long-word.lesson.json` (#3174) | `matching-animation/matching-long-word.png` | `matching-animation/matching-long-word.mobile.png` | v2.15.0+ |
| Matching - langes Wort, Auflösung: dieselbe Übung nach dem Prüfen mit einem falschen Paar, Ansicht „Korrektur" (#3186, #3318); die schmaleren Kacheln und die Zeilen „Deine Antwort"/„Richtige Antwort" trennen das Wort mit Trennstrich („bedeutungsunter-scheidende") statt es abzuschneiden (#3174) | `matching-animation/matching-long-word-resolved.png` | `matching-animation/matching-long-word-resolved.mobile.png` | v2.15.0+ |
| Sortier-Übung - Auswertung nach falscher Antwort: „Deine Antwort" zeigt die eingereichte Reihenfolge mit Haken oder Kreuz je Position (hier die ersten beiden Schritte vertauscht), darunter die „Lösung" in der richtigen Reihenfolge; Übungsmodus, also sofortiges Feedback; Fixture `e2e/fixtures/ordering-review.lesson.json` (#3260) | `ordering-review/falsche-reihenfolge.png` | `ordering-review/falsche-reihenfolge.mobile.png` | v2.15.0+ |
| Lektions-Modi — Übung | `lesson-modes/practice.png` | `lesson-modes/practice.mobile.png` | v2.1.0 |
| Lektions-Modi — Prüfung | `lesson-modes/exam.png` | `lesson-modes/exam.mobile.png` | v2.1.0 |
| Lektions-Modi — Zeit | `lesson-modes/timed.png` | `lesson-modes/timed.mobile.png` | v2.1.0 |
| Antwort-Umschalter — Meine Antwort | `answer-toggle/meine-antwort.png` | `answer-toggle/meine-antwort.mobile.png` | v2.1.0 |
| Antwort-Umschalter — Auflösung | `answer-toggle/aufloesung.png` | `answer-toggle/aufloesung.mobile.png` | v2.1.0 |
| GitHub-Export — Dialog | `github-export/share-dialog.png` | — (Desktop-Dialog) | v1.94.1 |
| QR-Code — App teilen | `qr-code/share-app.png` | — (Desktop-Dialog) | v1.94.1 |
| Zusammenfassungs-Sektionen — Settings-Unterbereich (#1411) | `summary-sections/settings.png` | `summary-sections/settings.mobile.png` | v2.1.0 |
| Mascot-Farbvarianten — Settings-Unterbereich, Level-/Badge-/XP-Freischaltung (#2861) | `mascot-variants/settings.png` | `mascot-variants/settings.mobile.png` | v2.13.0 |
| Feedback-Karte - Lautstärkeregler immer sichtbar, Spielmodus-Hinweis bei der Intensität (#2957) | `feedback-card/settings.png` | `feedback-card/settings.mobile.png` | v2.14.0+ |
| Spielmodus - Zusammenfassungskarte + "Details zum Spielmodus" aufgeklappt, Spielmodus an (#2959) | `playful-details/settings.png` | `playful-details/settings.mobile.png` | v2.14.0+ |
| Spielmodus - Details aufgeklappt, Spielmodus aus: Optionen ausgegraut + Hinweis (#2959) | `playful-details/settings-off.png` | `playful-details/settings-off.mobile.png` | v2.14.0+ |
| Spielmodus - das einmalige Ton-Angebot "Mit Sound spielen?" mit "Ja, Sounds an" und "Später" direkt nach dem Einschalten des Hauptschalters (#2875); jeder andere Spielmodus-Shot klickt es mit "Später" weg (#3227) | `playful-details/ton-angebot.png` | `playful-details/ton-angebot.mobile.png` | #3227 |
| Fehlerbericht - Dialog wie geöffnet: "Umgebungsinformationen" und "Aktionsverlauf" nicht angekreuzt, nur die Fehlermeldung ist gesetzt (#1480, #3804) | `error-report/dialog.png` | `error-report/dialog.mobile.png` | #3804 |
| Fehlerbericht - Aktionsverlauf über "Ansehen" geöffnet; das Kästchen bleibt leer, Ansehen ist kein Teilen (#1480, #3804) | `error-report/verlauf.png` | `error-report/verlauf.mobile.png` | #3804 |
| Fehlerbericht - Vollvorschau ohne Häkchen: nur Fehlerbeschreibung und Reproduktion, weder Umgebung noch Aktionsverlauf (#1480, #3804) | `error-report/vollvorschau.png` | `error-report/vollvorschau.mobile.png` | #3804 |
| Sync — Desktop-only-Hinweis, Dexie-Modus (#335/#1480) | `sync/desktop-only-hinweis.png` | `sync/desktop-only-hinweis.mobile.png` | v2.1.0 |
| Create-Lesson — Buchtext-Datei-Upload mit Kapitel-Picker (#1927) | `create-lesson/buch-upload-picker.png` | `create-lesson/buch-upload-picker.mobile.png` | v2.5.0+ |
| Create-Lesson — Token-Rollen auf einer Karte, nach "Rollen vorschlagen" (#3072) | `create-lesson/token-rollen.png` | `create-lesson/token-rollen.mobile.png` | v2.15.0+ |
| Viewport-Diagnose — Tap-Offset-Sonde, eingeklappt (#1569/#2779) | `viewport-diagnostic/eingeklappt.png` | `viewport-diagnostic/eingeklappt.mobile.png` | v2.13.0+ |
| Viewport-Diagnose — Details-Block geöffnet (#1569/#2779) | `viewport-diagnostic/details.png` | `viewport-diagnostic/details.mobile.png` | v2.13.0+ |
| Viewport-Diagnose — Settings-Sektion mit Schalter + Protokoll (#2782) | `viewport-diagnostic/settings-sektion.png` | `viewport-diagnostic/settings-sektion.mobile.png` | v2.13.0+ |
| Untere Tab-Leiste — opt-in Menüposition unten (#2786) | — (Leiste ist md:hidden) | `bottom-tab-bar/leiste.mobile.png` | v2.13.0+ |
| Lektions-Navigation — "Lektion N von M" mit Vor/Zurück (#2793) | `lesson-navigation/position-zeile.png` | `lesson-navigation/position-zeile.mobile.png` | v2.13.0+ |
| Erklärung nach der Antwort - Kasten „Erklärung" aufgeklappt nach falscher Antwort, gerendertes Markdown (#2991) | `exercise-explanation/falsche-antwort.png` | `exercise-explanation/falsche-antwort.mobile.png` | v2.15.0+ |
| Fremdes Bild als Link - ein Markdown-Bild von einem fremden Server erscheint im Theorie-Schritt als Link mit Bild-Symbol und Alternativtext, geladen wird erst nach einem Klick (#3803) | `content-privacy/bild-als-link.png` | `content-privacy/bild-als-link.mobile.png` | #3803 |
| Video-Karte ohne Vorschaubild - "Vertiefe das Thema" zeigt für ein YouTube-Video ein lokales Video-Symbol statt eines Bildes von `img.youtube.com` (#3803) | `content-privacy/video-karte.png` | `content-privacy/video-karte.mobile.png` | #3803 |
| Erklärungen generieren - Opt-in-Kontrollkästchen unter der Aufgabentyp-Auswahl im Buchtext-Schritt (#2992) | `create-lesson/erklaerungen-opt-in.png` | `create-lesson/erklaerungen-opt-in.mobile.png` | v2.15.0+ |
| Create-Lesson - Entwurfs-Hinweis "Entwurf gefunden" mit "Neu starten" und "Fortsetzen" über einem gespeicherten Autosave-Entwurf; jeder andere Creator-Shot wählt "Neu starten" (#3227) | `create-lesson/entwurf-hinweis.png` | `create-lesson/entwurf-hinweis.mobile.png` | #3227 |
| Erklärung im Inline-Editor - Markdown-Feld mit eingefügter Vorlage und Zeichenzähler; der Knopf "Vorlage einfügen" erscheint nur bei leerem Feld (#2992) | `exercise-explanation/editor-feld.png` | `exercise-explanation/editor-feld.mobile.png` | v2.15.0+ |
| Übungs-Vorschau im Lesson Creator - Desktop: Felder links, die Übung rechts, wie der Lernende sie sieht; Telefon: Umschalter "Editor"/"Vorschau" mit gewählter Vorschau (#4141) | `create-lesson/uebungs-vorschau.png` | `create-lesson/uebungs-vorschau.mobile.png` | #4141 |

> Die PNGs entstehen einmal pro Release im Workflow `feature-screenshots.yml`
> und werden vor dem Commit geprüft. Ein PR mit neuem Feature ergänzt hier
> seine Zeile mit dem Marker `<!-- shot-pending: rendered at the next release -->`
> (ein neuer Ordner trägt bis dahin eine `.gitkeep`); ein PR, der nur das
> Aussehen ändert, bringt keinen Screenshot mit.

## Screenshots aktualisieren (zum Release)

Vor dem Cut (`.claude/rules/release-workflow.md` Step 4c), auf develop:

```bash
gh workflow run feature-screenshots.yml --ref develop -f update=all
gh run download <run-id> --name feature-screenshots --dir e2e/visual/features
git status e2e/visual/features
```

Der Workflow rendert die PNGs im festgelegten Playwright-Container, in dem
auch die Visual-Baselines entstehen (#2715): Font-Anti-Aliasing
unterscheidet sich pro Maschine, darum werden sie in diesem einen Renderer
erzeugt. `update=all` rendert jeden Shot neu, `update=changed` nur fehlende
und abweichende. Das Artefakt enthält alle PNGs, auch unveränderte;
`git status` nach dem Download zeigt, welche sich bewegt haben. Er committet
nichts (#1532): **jedes** geänderte PNG prüfen, nur die gewollten per PR
committen und die `shot-pending`-Marker der gerenderten Zeilen entfernen.
Ohne `-f update` vergleicht er nur; der Vergleich schlägt fehl, solange eine
Zeile mit `shot-pending` ihr PNG noch nicht hat. `make capture-screenshots`
rendert dasselbe lokal, als Vorschau.

## Screenshots prüfen (Visual Regression)

```bash
make verify-screenshots
```

**Niemals** `--update-snapshots` benutzen, um einen Diff zu übertünchen, der
einen echten Bug zeigt: den Bug fixen; nur nach einer beabsichtigten visuellen
Änderung neu erzeugen.

### Katalog gegen Dateien (#3182)

`make verify-docs` (Check `feature-shots`) vergleicht jede Tabellenzeile mit
`e2e/visual/features/**.png`: eine genannte Datei, die fehlt, und eine Datei,
die keine Zeile nennt, sind rot. Ein Motiv, dessen Aufnahme noch aussteht,
trägt in seiner Zeile `<!-- shot-pending: <Grund> -->`; der Marker gilt nur,
solange mindestens eine Datei der Zeile fehlt (ein Marker auf einer
vollständigen Zeile ist rot), und verschwindet mit den Dateien.

## Manuell erfasste Features (nicht via Playwright erreichbar)

Manche Features sind fuer Playwright **nicht** erreichbar und werden von Hand in
den passenden Ordner aufgenommen:

- **`launcher/`** — der Desktop-Launcher ist eine native PyInstaller/Docker-GUI
  (`launcher/`), keine Web-Route. Seine Zustaende (Docker-nicht-aktiv-Dialog,
  Schritt-Checkliste, Port-Feld) mit dem OS-Screenshot-Tool aufnehmen und hier
  ablegen — kebab-case, gleiche Namenskonvention.
