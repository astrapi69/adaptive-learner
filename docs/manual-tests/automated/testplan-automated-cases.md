# Testplan: Automatisch geprüfte Fälle

Diese Fälle musst du nicht von Hand durchgehen. Für jeden prüft mindestens ein
laufender Test alles, was der Fall verlangt. Die Seite sagt, welcher Test das
ist.

- **Wofür sie da ist**: Du suchst eine Nummer, die im Plan fehlt, oder willst
  wissen, ob etwas schon geprüft wird. Die Nummern sind dieselben wie vorher.
- **Was „Test“ nennt**: erst die Datei, nach `::` den Namen des Tests darin.
  Ein Name kann ein Muster für mehrere Fälle sein, dann steht `%s` oder `$name`
  darin.
- **Wann ein Fall hierher kommt**: wenn jemand den Test gegen den Fall gelesen
  hat und nichts offen bleibt. Ist auch nur ein Teil offen, bleibt der Fall im
  Plan ([#4357](https://github.com/astrapi69/adaptive-learner/issues/4357)).
- **Was passiert, wenn ein Test verschwindet**: `python3
  scripts/testplan_ids.py --check` schlägt an, auch in der CI. Dann bekommt der
  Fall einen anderen Test oder kommt zurück in den Plan.

Der Plan für Menschen beginnt [hier](../testplan-adaptive-learner.md).

## Launcher (Desktop)

### Portwechsel: Datenmitnahme (#2069) (TS-0015)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0091 | Der Hinweis zum Portwechsel verlinkt auf die passende Hilfeseite (#2069) | `frontend/src/pages/onboarding/Landing.test.tsx` :: `shows the hint on a self-hosted Dexie origin with a port` |
| TC-0093 | Die offizielle Webversion zeigt keinen Hinweis zum Portwechsel (#2069) | `frontend/src/pages/onboarding/Landing.test.tsx` :: `hides the hint on the canonical Dexie deployment (no port)` |

## Übungstypen und Spielmodus

### Übungstypen (visuell prüfen) (TS-0021)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0117 | Die Kacheln einer Zuordnung sind gleich hoch, Zeile für Zeile | `e2e/dexie/exercise-types.spec.ts` :: `TC-0117, TC-0124: matching rows and picture tiles have the same height, however long a label is` |
| TC-0119 | Bei Zuordnungen bleibt die linke Spalte in Lektionsreihenfolge, auch beim Auflösen, und nur die rechte ist gemischt (#2882, #2872) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the left column in authored order on every mount (#2882)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `does not pin the first-authored right item to a fixed display position`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the displayed left order in the solve view (#2872)` |
| TC-0120 | Die Korrektur der Wort-Kacheln zeigt die Wörter mit Abstand | `e2e/dexie/exercise-types.spec.ts` :: `TC-0120, TC-0121: a wrong sentence is corrected with its spaces, a right one stays on the page` |
| TC-0121 | Ein richtig gebauter Satz bleibt stehen, mit Erfolgsmeldung und Weiter-Knopf (#2494) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0120, TC-0121: a wrong sentence is corrected with its spaces, a right one stays on the page` |
| TC-0123 | Eine gewählte falsche Option, die der Lösung ähnelt, ist falsch, auch in der Wiederholung; ein Tippfehler gilt nur beim Tippen als richtig (#3167) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0123, TC-0925: a chosen near miss is wrong, a typed one is not, and capitals count only where the exercise says so` |
| TC-0124 | Die Kacheln der Bildauswahl sind gleich hoch | `e2e/dexie/exercise-types.spec.ts` :: `TC-0117, TC-0124: matching rows and picture tiles have the same height, however long a label is` |
| TC-0125 | Bildauswahl, bewertetes Quiz und Textverständnis mischen ihre Optionen, behalten die Reihenfolge beim erneuten Öffnen und werten nach Inhalt (#2317) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0125: the options are mixed, and keep their order when the exercise is opened again`<br>`frontend/src/components/exercises/renderers/picture-choice/PictureChoiceExercise.test.tsx` :: `does not place the correct tile at the same display position across many exercises`<br>`frontend/src/components/exercises/renderers/picture-choice/PictureChoiceExercise.test.tsx` :: `grades by content, not display position, after shuffling` |
| TC-0126 | Die Zuordnung mischt die rechte Spalte, die Wort-Kacheln die Leiste; die Reihenfolge bleibt, solange die Übung offen ist, und gewertet wird nach Inhalt (#2371, #2372, #2882) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `does not pin the first-authored right item to a fixed display position`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the left column in authored order on every mount (#2882)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps both column orders stable across re-renders within one mount`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `grades by pair identity, untouched by display order`<br>`frontend/src/components/exercises/renderers/word-tiles/useWordTilesDnd.shuffle.test.ts` :: `does not pin the first solution tile to a fixed display position` |
| TC-0127 | Die Zuordnung hat keinen Tipp-Knopf; Freitext, Lückentext und Wort-Kacheln behalten ihren (#2443) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0127, TC-0128: matching offers no hint; the other types offer one paid hint, the author's words first` |
| TC-0128 | Ein Tipp-Knopf je Übung: zuerst der Autoren-Hinweis, jede Stufe kostet XP, nach dem Prüfen und in der Prüfung keiner (#3168) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0127, TC-0128: matching offers no hint; the other types offer one paid hint, the author's words first`<br>`frontend/src/components/exercises/renderers/audio-tiles/AudioTilesExercise.test.tsx` :: `routes the authored hint through the XP button` |
| TC-0129 | Die Erklärung ist nach einer falschen Antwort offen und nach einer richtigen zugeklappt, folgt der Einstellung und erscheint nie in der Prüfung (#2991) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0129: the explanation opens after a wrong answer, folds after a right one, follows the setting and stays out of an exam`<br>`e2e/dexie/exercise-explanation.spec.ts` :: `the review preference hides the explanation live` |
| TC-0130 | Die Zuordnung eines Wissens-Sets hat keinen Übersetzungs-Untertitel und keine Spaltentitel; ein Sprach-Set behält sie (#2392) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `omits the term/definition subtitle + column labels for a knowledge domain (#2392)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `treats source==target as knowledge and drops the definition label (#2392)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps the direction subtitle for a language exercise (regression, #2392)` |
| TC-0132 | Ein Wort, das breiter als seine Kachel ist, bricht bei 375 px im Rahmen um, vor und nach dem Prüfen, getrennt in der Sprache des Inhalts (#3174) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0132: a word wider than its tile wraps inside the frame, before and after the check, in the language of the content` |
| TC-0133 | Das Schwierigkeits-Abzeichen erscheint nur, wenn die Karte eine Schwierigkeit hat, bei jedem Übungstyp, lesbar in allen Farbschemata (#1693) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0133: only an exercise whose card has a difficulty shows the badge, readable in every theme`<br>`frontend/src/components/exercises/shared/ExerciseDifficultyBadge.test.tsx` :: `reproduction: a valid level renders a labelled badge` |
| TC-0912 | Ein Toast während einer Lektion liegt über der Fußzeile und schließt bei einem Tipp (#3235) | `e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `outside a run the container keeps its app-wide shape`<br>`frontend/src/components/feedback/AppToastContainer.test.tsx` :: `keeps the app-wide shape outside a run: bottom-right, no tap-to-close, no lift` |
| TC-0915 | Die Fußzeile auf dem Telefon zählt die Paare neben „Prüfen“, in Lektion, Wiederholung, Zufall und Endlos (#3237) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0915, TC-0949: the footer counts the pairs, and pairing again moves or swaps a pair without losing one`<br>`e2e/dexie/exercise-types.spec.ts` :: `TC-0915: the shuffled, endless and review runs count the pairs in the footer too` |
| TC-0925 | Groß- und Kleinschreibung zählt nur in Freitext-Übungen, die es verlangen; ein Tippfehler bleibt erlaubt (learn-content-engine#242) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0123, TC-0925: a chosen near miss is wrong, a typed one is not, and capitals count only where the exercise says so`<br>`frontend/src/lib/exercises/grading/free-text-grading.test.ts` :: `with it, a typo in the right case keeps its tolerance` |
| TC-0949 | Ein Antippen einer gepaarten Kachel wählt sie nur aus; neu gepaart wandert das Paar oder zwei tauschen, und keines geht verloren (#3237) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0915, TC-0949: the footer counts the pairs, and pairing again moves or swaps a pair without losing one`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `re-pairs from the right column the same way` |

### Testmodus (Vorschau-Build, #2319) (TS-0022)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0138 | Der Testmodus lässt sich im Banner beenden und ist nach Verlassen der Lektion aus | `frontend/src/components/lesson/testmode/TestModeBanner.test.tsx` :: `exit control calls disable`<br>`frontend/src/hooks/lesson/modes/useTestMode.test.tsx` :: `enables + disables when the build opted in`<br>`frontend/src/hooks/lesson/modes/useTestMode.test.tsx` :: `starts disabled again after remount (no persistence)` |

### Lern-Modi (jeden einmal durchspielen) (TS-0023)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0140 | Der Umschalter für den Lernmodus ist im aufklappbaren Optionsbereich der Lektion erreichbar (#1628) | `e2e/manual-automation/lesson-modes.spec.ts` :: `the mode toggle is enabled on a fresh lesson (#1027)`<br>`frontend/src/components/lesson/chrome/LessonOptionsPanel.test.tsx` :: `starts collapsed by default (children hidden)` |
| TC-0141 | Die Optionen einer eigenen Lektion führen in den Editor, genau diese Lektion ist geladen; eine Lektion aus einem Repository hat den Eintrag nicht (#2766) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0141: the options of an own lesson lead into the editor with this lesson loaded`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0142 | Heruntergeladene Lektionen und Analyse-Lektionen bieten im Options-Panel keinen Editor-Eintrag (#2766) | `frontend/src/components/lesson/chrome/LessonOptionsBar.test.tsx` :: `offers no editor link for a downloaded lesson (#2766)`<br>`frontend/src/components/lesson/chrome/LessonEditLink.test.tsx` :: `renders nothing for a $label` |
| TC-0143 | Eine Mentor-Notiz behält Kategorie und Text, öffnet sich vorausgefüllt und lässt sich entfernen; jeder Schritt hat den Knopf (#2768) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0143: a note is stored with its category, opens filled in and can be removed`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0144 | Mentor-Notizen bleiben nach dem Neuladen und erneuten Öffnen der Lektion erhalten (#2768) | `frontend/src/lib/lesson/mentor-notes-store.test.ts` :: `stores a note and reads it back after a 'reload'`<br>`frontend/src/components/lesson/mentor/LessonMentorNote.test.tsx` :: `prefills an existing note and can remove it` |
| TC-0145 | Die Zusammenfassung einer eigenen Lektion listet die Notizen mit Anzahl, Kategorie, Text, Entfernen und dem Weg in den Editor; ohne Notizen und bei einer Lektion aus einem Repository fehlt der Block (#2768) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0145, TC-0147: the summary and the editor list the notes, and a removed note is gone everywhere`<br>`e2e/dexie/mentor-notes.spec.ts` :: `TC-0141, TC-0143, TC-0145: a lesson from a repository has neither the editor link nor notes` |
| TC-0146 | Heruntergeladene und Analyse-Lektionen zeigen keine Mentor-Notizen (#2768) | `frontend/src/components/lesson/mentor/LessonMentorNote.test.tsx` :: `renders nothing for a $label`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `mounts no mentor-note control for a downloaded lesson (#2768)`<br>`frontend/src/components/lesson/summary/MentorNotesSummary.test.tsx` :: `renders nothing for a non-own set even with a stray note`<br>`frontend/src/components/create-lesson/MentorNotesEditPanel.test.tsx` :: `renders nothing without notes and for non-own sets` |
| TC-0147 | Der Editor listet die Notizen über dem Assistenten; eine dort entfernte Notiz ist auch in Lektion und Zusammenfassung weg (#2769) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0145, TC-0147: the summary and the editor list the notes, and a removed note is gone everywhere` |
| TC-0148 | Der KI-Vorschlag zu einer Notiz: ohne Schlüssel der Hinweis auf den eigenen Schlüssel, mit Schlüssel der Text, bei leerer Antwort eine Meldung (#2769) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0148: the AI suggestion for a note needs a key, shows the text, and says when nothing came back` |
| TC-0149 | Der Optionen-Knopf steht ab 375 px in der Zeile der Fortschrittsanzeige und überlappt sie auch darunter nicht (#1942) | `e2e/dexie/mentor-notes.spec.ts` :: `TC-0149: the options button shares the row of the progress bar` |
| TC-0150 | Der Prüfungsmodus blendet Hilfen aus, zeigt das Ergebnis am Ende und gibt 1,5-fache XP (#1007) | `frontend/src/hooks/lesson/modes/useLessonMode.test.tsx` :: `hides the hint button in exam mode but shows it in practice`<br>`frontend/src/hooks/lesson/modes/useLessonMode.test.tsx` :: `hides the word-tiles My-answer / Solution toggle in exam mode`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `exam renders ONE submit-and-advance button, forward-only, and it submits + advances`<br>`frontend/src/components/lesson/summary/LessonSummary.exam.test.tsx` :: `marks a passing run (>= 60%) as passed in exam mode (#1007 Phase 2)`<br>`frontend/src/storage/gamification/lesson-xp-dexie.test.ts` :: `exam mode ignores corrections (first-pass result stands)`<br>`plugins/adaptive-learner-plugin-gamification/tests/test_xp_service.py` :: `test_lesson_xp_exam_multiplier_scales_award` |
| TC-0151 | Zeitmodus: Der Countdown-Balken beginnt voll, schrumpft, wechselt zweimal die Farbe und beendet die Frage | `e2e/dexie/learning-modes.spec.ts` :: `TC-0151: the countdown bar shrinks, changes its colour twice and ends the question` |
| TC-0152 | Fehler wiederholen: Nur die falsch beantworteten Aufgaben kommen wieder | `e2e/dexie/learning-modes.spec.ts` :: `TC-0152: the mistakes again brings only the exercises answered wrong` |
| TC-0153 | Der Rückwärts-Modus tauscht die Spalten der Zuordnung und fragt beim Lückentext eine andere Lücke; die umgedrehte Antwort wird gewertet (#4458) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0153: the reverse mode swaps the matching columns and asks for another gap, and grades the reversed answer` |
| TC-0154 | Der gemischte Modus mischt Aufgaben aus verschiedenen Lektionen | `frontend/src/lib/shuffle/shuffle-lesson.test.ts` :: `pools exercises from every lesson and drops theory steps`<br>`frontend/src/lib/shuffle/shuffle-lesson.test.ts` :: `never places more than 3 consecutive from the same lesson` |
| TC-0155 | Endlos geht über die Aufgaben des Sets hinaus weiter, und die Statistik zählt mit | `e2e/dexie/learning-modes.spec.ts` :: `TC-0155: endless goes on beyond the exercises of the set and counts along` |
| TC-0156 | Endlosmodus: Enter auf der Abschlussseite führt zum Dashboard (#1864) | `frontend/src/pages/lesson/EndlessLesson.enter-summary.test.tsx` :: `auto-focuses the sole 'Back to Dashboard' button so Enter exits` |
| TC-0157 | Fehler wiederholen: Enter auf der Abschlussseite führt zurück zur Lektion (#1864) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `all-corrected summary auto-focuses the sole 'Back to lesson' button so Enter returns to the lesson (#1864)` |
| TC-0158 | Auf der Zusammenfassung startet Enter die nächste Lektion, nicht eine andere Karte (#1943, #4360) | `frontend/src/components/lesson/summary/LessonSummary.enter.test.tsx` :: `starts the next lesson with the default settings`<br>`e2e/dexie/lesson-complete-on-summary.spec.ts` :: `Enter on the summary starts the next lesson with the default settings (#4360)`<br>`e2e/dexie/lesson-complete-on-summary.spec.ts` :: `going on with Next lesson leaves the finished lesson completed, with XP and in the set view`<br>`frontend/src/components/lesson/summary/NextStepSuggestions.test.tsx` :: `Enter picks the PRIMARY card, not a secondary one` |
| TC-0159 | Nach der letzten Lektion eines Sets löst Enter auf der Zusammenfassung nichts aus (#1943) | `frontend/src/components/lesson/summary/NextStepSuggestions.test.tsx` :: `last lesson without a next card: Enter does nothing, no error` |
| TC-0160 | „Fehler korrigieren“ fragt nur die falschen Paare, mit mindestens zwei Paaren auf dem Brett (#1874) | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so`<br>`frontend/src/lib/lesson/error-replay.test.ts` :: `4 pairs, 1 wrong` |
| TC-0161 | Die Einstellung „Fehler wiederholen“ wechselt zwischen allen Paaren und nur den falschen | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so` |
| TC-0162 | Freitext und Lückentext werden nur dort wiederholt, wo sie falsch waren | `e2e/dexie/exercise-types.spec.ts` :: `TC-0160, TC-0161, TC-0162: redoing mistakes asks the wrong pairs only, all pairs once the setting says so`<br>`frontend/src/lib/lesson/error-replay.test.ts` :: `free-text / cloze pass through unchanged (regression)` |
| TC-0963 | Nach „Neu starten“ nennt die Zusammenfassung nur die Minuten dieser Runde; die gespeicherte Lernzeit behält jeden Besuch (#3747) | `e2e/dexie/learning-modes.spec.ts` :: `TC-0963: the summary names the minutes of this run, the statistics keep the whole time` |

### Spielmodus (#2844) (TS-0024)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0163 | Der Schalter für spielerische Lektionen ist vorhanden und anfangs aus (#2844) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the section with the toggle off by default`<br>`frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0164 | Die Details zum Spielmodus sind eingeklappt und erst bei eingeschaltetem Spielmodus bedienbar (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `collapses the game details by default and keeps every sub-control mounted`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `disables every detail control and shows the notice while game mode is off`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `enables them without reload when the master is switched on` |
| TC-0165 | Am Lektionsstart erscheint der Hinweis auf den Spielmodus mit „Einschalten“ und einem Schließen-Knopf (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `shows while playful mode is off and the hint is not dismissed`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `'Turn on' enables the mode, hides the banner, and stops future hints`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the close control dismisses permanently without enabling the mode`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it` |
| TC-0166 | Einschalten im Banner aktiviert den Spielmodus, zeigt einen Toast und blendet das Banner aus (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `'Turn on' enables the mode, hides the banner, and stops future hints`<br>`e2e/dexie/toast-above-run-footer.spec.ts` :: `a toast raised during a run does not cover the footer, and a tap closes it`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `reflects an already-enabled playful mode` |
| TC-0167 | Ein geschlossenes Spielmodus-Banner kommt nicht wieder und der Spielmodus bleibt aus (#2844) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the close control dismisses permanently without enabling the mode`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `renders nothing once dismissed` |
| TC-0168 | Im Spielmodus wird jede richtige Antwort gelobt und eine fehlerfreie Lektion bringt Konfetti, auch bei dezent eingestellter Intensität (#2844) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0169 | Reduzierte Bewegung hält das Feedback auch im Spielmodus dezent | `frontend/src/lib/feedback/feedbackPref.test.ts` :: `reduced motion still wins over playful mode`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `confetti + milestones allowed for normal/enthusiastic, not subtle`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `subtle never praises a correct answer` |
| TC-0170 | Ohne Spielmodus gilt die eingestellte Feedback-Stärke | `frontend/src/lib/feedback/feedbackPref.test.ts` :: `keeps the stored level when playful mode is off`<br>`frontend/src/lib/feedback/feedbackPref.test.ts` :: `uses the stored level when reduced motion is not requested` |

### Lernfunke-Maskottchen (#2849, nur bei aktivem Spielmodus) (TS-0025)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0172 | Der Lernbegleiter steht nur im Spielmodus neben der Fortschrittsleiste und hat einen Namen für Screenreader (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0173 | Nach einer richtigen Antwort hüpft der Lernbegleiter fröhlich und kehrt zur Ruhe zurück (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0174 | Nach einer falschen Antwort wackelt der Lernbegleiter und sagt nichts (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0176 | Am Ende der Lektion ist der Lernbegleiter größer, feiert und lobt in einer Sprechblase, die von selbst verschwindet (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0168, TC-0172, TC-0173, TC-0174, TC-0176: it reacts to each answer, and every right answer is praised` |
| TC-0177 | Bei reduzierter Bewegung wechselt das Gesicht, aber nichts hüpft oder wackelt (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0177: with reduced motion the face changes and nothing moves` |
| TC-0178 | In einer Prüfung reagiert der Lernbegleiter nicht auf richtig oder falsch; er feiert jedes Viertel des Wegs, egal wie die Antworten waren (#2849, #2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |
| TC-0179 | Bei 320 px bricht die Zeile an der Fortschrittsleiste um, nichts überlappt oder ist abgeschnitten (#2849) | `e2e/dexie/game-mode.spec.ts` :: `TC-0179: on a phone the row wraps and nothing covers the progress bar` |

### Maskottchen-Varianten (#2861, Farbwelten des Lernfunke) (TS-0026)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0180 | Die Details zum Spielmodus zeigen den Lernbegleiter in fünf Farbwelten samt Hinweis (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0181 | Ein neuer Lernender kann nur die erste Farbwelt wählen, die anderen nennen ihre Bedingung (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0182 | Ab Level 3 ist die zweite Farbwelt wählbar, und die Wahl bleibt nach dem Neuladen (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |
| TC-0183 | Beim Wechsel der Variante färbt sich die Figur in der offenen Lektion sofort um (#2861) | `frontend/src/components/lesson/mascot/LessonMascot.test.tsx` :: `re-renders live when the variant changes (#2861)` |
| TC-0184 | Gold kostet 250 XP mit einem zweiten Klick, ist sofort gewählt und bleibt (#2861) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0180, TC-0181, TC-0182, TC-0184: five variants say how they unlock, a choice stays, and gold costs 250 XP with a second click` |

### Spielmodus-Sounds (#2875) (TS-0027)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0186 | Der Schalter für die Spielmodus-Sounds ist anfangs aus und hat einen Hinweistext (#2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0187 | Die Frage nach Sound im Spielmodus erscheint nur bis zur ersten Antwort (#2875) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `offer 'yes' enables sounds; 'later' only dismisses`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `an answered offer never returns` |
| TC-0188 | „Mit Sound einschalten“ im Hinweis am Lektionsstart aktiviert Spielmodus und Töne in einem Klick (#2875) | `frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `enables game mode AND its sounds in one click`<br>`frontend/src/components/lesson/chrome/PlayfulModeHint.test.tsx` :: `the plain turn-on leaves sounds off` |
| TC-0190 | Ohne Spielmodus-Töne gibt es keine Fanfare und keinen Tonanstieg, ohne globale Töne ist alles still (#2875) | `frontend/src/lib/audio/sound-effects.test.ts` :: `is a no-op when sounds are disabled`<br>`frontend/src/lib/learning/playful/playfulSoundsPref.test.ts` :: `the gate needs BOTH game mode and its sound flag`<br>`frontend/src/lib/praise/celebration-bus.test.ts` :: `keeps the pitch flat outside game-mode sounds`<br>`frontend/src/lib/praise/celebration-bus.test.ts` :: `plays the fanfare on lesson_complete only with game-mode sounds` |
| TC-0191 | Eine Prüfung spielt keinen Ton für richtig oder falsch; die Fanfare am Ende bleibt (#2875) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |

### Feedback-Karte: Lautstärke immer sichtbar + Spielmodus-Hinweis (#2957) (TS-0028)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0192 | Lautstärke, Prozentanzeige und Test-Taste sind auch bei ausgeschalteten Tönen sichtbar (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0193 | Der Lautstärkeregler gilt auch für die Spielmodus-Sounds; sind beide Schalter aus, bleibt die Test-Taste still (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0193: the volume slider sets the game mode's sounds too` |
| TC-0194 | Beim Einschalten des Spielmodus erscheint der Hinweis an der Feedback-Intensität sofort (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0195 | Beim Ausschalten verschwindet der Hinweis, die gewählte Intensität bleibt (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |
| TC-0196 | Bei reduzierter Bewegung sind beide Hinweise sichtbar, und es gibt weder Lob noch Konfetti (#2957) | `e2e/dexie/game-mode.spec.ts` :: `TC-0186, TC-0192, TC-0194, TC-0195, TC-0196: the feedback card and the sound switch follow game mode at once` |

### Spannungssysteme: Herzen + Countdown-Ring (#2878, opt-in, Standard aus) (TS-0029)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0197 | Herzen und Countdown-Ring sind anfangs aus; ihre Zahlen werden mit dem Schalter bedienbar und bleiben zwischen 1 und 5 sowie 5 und 120 (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0197: hearts and time ring are off, and their numbers stay in range` |
| TC-0198 | Jede falsche Antwort leert ein Herz, und die Leiste schüttelt sich (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0198, TC-0199: a wrong answer costs a heart, and at zero the learner tries again or leaves` |
| TC-0199 | Ohne Herzen fängt man mit vollen Herzen neu an oder geht; Gelöstes bleibt erhalten (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0198, TC-0199: a wrong answer costs a heart, and at zero the learner tries again or leaves` |
| TC-0200 | Fehler in der Zusammenfassung zu korrigieren kostet kein Herz (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0200: correcting mistakes on the summary costs no heart` |
| TC-0201 | Der Countdown-Ring wird gelb und rot, beendet beim Ablauf die Serie, kostet ein Herz und lässt die Übung offen (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0201: the ring runs out, costs a heart and leaves the exercise open` |
| TC-0202 | Im Prüfungs- und Auf-Zeit-Modus erscheint beides nicht; der Auf-Zeit-Modus behält seinen eigenen Balken (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0202: neither appears in the ${mode} mode` |
| TC-0203 | Punktzahl, Sterne und Fortschritt sind mit und ohne Herzen und Ring gleich (#2878) | `e2e/dexie/game-mode.spec.ts` :: `TC-0203: score, stars and progress are the same with and without them` |

### Serien-Bonus-XP (#2893, Standard an, nur im Spielmodus) (TS-0030)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0204 | Serien-Bonus-XP ist anfangs an und seine Obergrenze bleibt zwischen 5 und 20 (#2959, #2893) | `frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `renders the cluster heading and the switch ON by default with the cap enabled at 10`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `disabling persists and disables the cap input`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulXpBlock.test.tsx` :: `clamps the cap on change and persists the clamped value`<br>`frontend/src/lib/learning/playful/playfulComboXpPref.test.ts` :: `clamps the cap: %s` |
| TC-0205 | Die Zusammenfassung nennt den Serien-Bonus, und die angezeigten XP sind die gutgeschriebenen (#2893, #4441) | `e2e/dexie/game-mode.spec.ts` :: `TC-0205, TC-0206: it counts from the third right answer in a row and lands on the account`<br>`e2e/dexie/game-mode.spec.ts` :: `#4441: the day's first lesson shows the XP with the day's bonus` |
| TC-0206 | Der Bonus zählt ab der dritten richtigen Antwort in Folge, auch in einer neuen Serie nach einem Fehler (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0205, TC-0206: it counts from the third right answer in a row and lands on the account` |
| TC-0207 | Eine lange Serie bringt nicht mehr als die Obergrenze (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0207, TC-0208: the cap holds, and without the switch or game mode there is no bonus` |
| TC-0208 | Ohne den Schalter oder ohne Spielmodus gibt es keinen Bonus, und die XP sind die des normalen Modus (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0207, TC-0208: the cap holds, and without the switch or game mode there is no bonus` |
| TC-0209 | Eine Prüfung bringt keinen Serien-Bonus (#2893) | `e2e/dexie/game-mode.spec.ts` :: `TC-0178, TC-0191, TC-0209: an exam gives nothing away before its end and earns no streak bonus` |

### Arcade-Minispiele (#2887, Standard an, nur im Spielmodus) (TS-0031)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0210 | Die Arcade ist anfangs an und ihre Zahlenfelder halten ihre Grenzen ein (#2959, #2887) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with editable snake/memory/simon fields`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the number inputs`<br>`frontend/src/lib/learning/playful/playfulArcadePref.test.ts` :: `clamps: %s` |
| TC-0211 | Die Karte auf dem Dashboard öffnet die Arcade; ist ein Schalter aus, nennen Karte und Seite ihn und führen in die Einstellungen (#2887, #3216) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0211: the dashboard card and the notice name the switch that is off` |
| TC-0212 | Lern-Memory nutzt heruntergeladene Sets, wählt das zuletzt gelernte vor und zählt die Versuche (#2887, #2899) | `frontend/src/pages/arcade/MemoryGame.test.tsx` :: `loads cached sets only and renders two cards per pair`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `preselects the most recently learned cached set, not the first`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `an anonymous run keeps the first cached set`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `revealing a pair locks it and advances the progress`<br>`frontend/src/pages/arcade/MemoryGame.test.tsx` :: `matching every pair shows the win message with the try count`<br>`frontend/src/lib/arcade/memory.test.ts` :: `a mismatch stays visible until the next reveal clears it` |
| TC-0213 | Snake kostet 200 XP mit einem zweiten Klick, bleibt mit zu wenig XP gesperrt und nach dem Neuladen freigeschaltet (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0214 | Snake gehorcht Pfeilen, Buchstaben und Wischgesten; Pause hält es an, Futter macht es länger, eine Wand oder das Ende der Zeit beendet die Runde, und der Bestwert bleibt (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0214, TC-0215: arrows, letters and swipes steer, pause holds the clock, food grows, walls and time end the round, the best score stays, no XP` |
| TC-0215 | Eine gewonnene Runde Snake bringt keine XP (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0214, TC-0215: arrows, letters and swipes steer, pause holds the clock, food grows, walls and time end the round, the best score stays, no XP` |
| TC-0216 | Bei reduzierter Bewegung animieren weder Snake noch das Memory (#2887) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0216: with reduced motion neither game moves a card or a field` |

### Arcade: TicTacToe (#2906, 100-XP-Freischaltung) (TS-0032)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0217 | Tic-Tac-Toe steht zwischen Memory und Snake und kostet 100 XP oder ein Ticket (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0218 | Bei Tic-Tac-Toe setzt die App nach kurzer Pause ihr O und belegte Felder sind gesperrt (#2906) | `frontend/src/pages/arcade/TicTacToeGame.test.tsx` :: `places X, shows the thinking beat, then the AI's O lands`<br>`frontend/src/pages/arcade/TicTacToeGame.test.tsx` :: `occupied cells and the AI turn are disabled` |
| TC-0219 | Die App ist schlagbar, und die Gewinnreihe wird hervorgehoben (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0219, TC-0220: it can be won, lost and drawn, ends with a restart and gives no XP` |
| TC-0220 | Eine verlorene oder unentschiedene Runde endet mit „Neu starten“, und keine Runde bringt XP (#2906) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0219, TC-0220: it can be won, lost and drawn, ends with a restart and gives no XP` |

### Arcade: Simon (#2907, 300-XP-Freischaltung) (TS-0033)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0221 | Simon steht nach Snake und kostet 300 XP oder ein Ticket (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0213, TC-0217, TC-0221: the locked games cost 100, 200 and 300 XP, paid with a second click, or one ticket for a round` |
| TC-0222 | Das Farbspiel zeigt erst die Folge Feld für Feld und gibt dann die Felder frei | `frontend/src/pages/arcade/SimonGame.test.tsx` :: `plays the sequence back, then the right pad wins at the target`<br>`frontend/src/lib/arcade/simon.test.ts` :: `plays a longer sequence pad by pad before the input opens` |
| TC-0223 | Eine richtige Eingabe verlängert die Farbfolge um ein Feld und spielt sie neu ab | `frontend/src/pages/arcade/SimonGame.test.tsx` :: `a completed round grows the sequence and replays it`<br>`frontend/src/lib/arcade/simon.test.ts` :: `extends the sequence with the injected rand after a full round` |
| TC-0224 | Ein falsches Feld beendet die Runde mit der erreichten Länge, die Ziellänge gewinnt, ohne XP (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0224, TC-0227: a wrong field ends with the reached length, the target length wins, without XP and without movement` |
| TC-0225 | Mit Sounds hat jedes Feld seinen eigenen Ton, ohne bleibt das Spiel stumm (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0225: each field has its own tone when sounds are on, and none when they are off` |
| TC-0226 | Die Simon-Ziellänge bleibt zwischen 5 und 15 und ist ohne Arcade gesperrt (#2959) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `clamps and persists the number settings`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the number inputs`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with editable snake/memory/simon fields`<br>`frontend/src/lib/learning/playful/playfulArcadePref.test.ts` :: `clamps: %s` |
| TC-0227 | Bei reduzierter Bewegung wechselt ein Feld, ohne größer zu werden (#2907) | `e2e/dexie/arcade-games.spec.ts` :: `TC-0224, TC-0227: a wrong field ends with the reached length, the target length wins, without XP and without movement` |

### Blitzrunden (#2888, Standard an, nur im Spielmodus) (TS-0034)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0228 | Sonderrunden sind anfangs an und die Kartenzahl bleibt zwischen 5 und 20 (#2959, #2888) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with an editable card count of 10`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the card-count input`<br>`frontend/src/lib/learning/playful/playfulSpecialRoundsPref.test.ts` :: `clamps the card count: %s` |
| TC-0229 | Die Blitzrunde ist sichtbar, aber gesperrt, bis jede Lektion des Sets einen Stern hat (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `stays visible-but-locked while the set is unfinished`<br>`frontend/src/lib/flash-round/flash-round.test.ts` :: `stays locked when %s` |
| TC-0230 | Die Blitzrunde beginnt mit dem am häufigsten falschen Wort und trägt ihren eigenen Titel; der Ring läuft ab, ohne zu prüfen, und reißt die Serie (#2888) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0230, TC-0231: the flash round starts with the most missed word, its ring runs out without grading, and it leads back to the set`<br>`frontend/src/hooks/lesson/useLessonCountdown.test.tsx` :: `emits exactly ONE wrong-answer celebration on expiry and stops` |
| TC-0231 | Die Blitzrunde führt zum Set zurück, nicht zu einer Lektion (#2888) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0230, TC-0231: the flash round starts with the most missed word, its ring runs out without grading, and it leads back to the set` |
| TC-0232 | Bei einem fehlerfreien Set bleibt die Blitzrunde gesperrt und sagt, dass alles perfekt ist (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `a perfect set (no errors) stays disabled with the perfect tooltip` |
| TC-0233 | Ohne Sonderrunden oder ohne Spielmodus gibt es keine Blitzrunden-Karte (#2888) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `renders nothing while the game mode is off`<br>`frontend/src/components/content/FlashRoundCard.test.tsx` :: `disappears when the special-rounds switch is off` |
| TC-0234 | Normales Fehlerwiederholen zeigt keinen Countdown-Ring (#2888) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `a plain replay renders no countdown ring (parity)` |
| TC-0235 | Die Blitzrunde fragt nur falsche Wörter, aus jeder Lektion; eine richtige Antwort zählt dort, wo das Wort falsch war, falsche sperren die Runde nie, und kein Lektionsfortschritt wird geschrieben (#2888, #4452) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0235: the flash round asks the missed words of every lesson, clears them where they were missed, and never locks itself` |

### Spiel-Tickets (#2889, Standard an, nur im Spielmodus) (TS-0035)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0236 | Spiel-Tickets sind anfangs an und ihre Höchstzahl bleibt zwischen 1 und 10 (#2959, #2889) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default with an editable cap of 5`<br>`frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `disabling persists and disables the cap input`<br>`frontend/src/lib/learning/playful/playfulTicketsPref.test.ts` :: `clamps below to 1`<br>`frontend/src/lib/learning/playful/playfulTicketsPref.test.ts` :: `clamps above to 10` |
| TC-0237 | Eine Lektion ohne Fehler bringt ein Ticket, und „Jetzt spielen“ führt zur Arcade (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0238 | Bei ausgeschalteter Arcade gibt es weder Ticket noch Banner, eingeschaltet kommen beide zurück (#3029) | `frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `renders nothing while the arcade switch is off (#3029)`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `the arcade switch round-trips: off hides, on brings it back (#3029)`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `a full-score run banks one ticket and shows the banner` |
| TC-0239 | Ein fehlerfreier Durchlauf mit allen Herzen bringt zwei Tickets (#2889, #2878) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0240 | Eine Serie von 3, 7, 14 oder 30 Tagen bringt mit der ersten Lektion des Tages je ein Ticket, jedes nur einmal (#2889, #4443) | `e2e/dexie/game-mode.spec.ts` :: `TC-0240, #4443: the first lesson of the third day in a row brings the streak ticket, once`<br>`frontend/src/components/lesson/summary/SummaryTicketReward.test.tsx` :: `streak milestones bank their tickets alongside the run`<br>`frontend/src/lib/arcade/ticket-rules.test.ts` :: `exposes the fixed milestone ladder` |
| TC-0241 | Mehr Tickets als das Maximum gibt es nicht, ein blockierter Meilenstein wird nachgereicht (#2889) | `frontend/src/lib/arcade/ticket-store.test.ts` :: `awardTickets adds up to the cap and reports what was granted`<br>`frontend/src/lib/arcade/ticket-store.test.ts` :: `a milestone blocked by the cap stays available for later` |
| TC-0242 | Eine abgeschlossene Lektion erneut zu öffnen bringt kein Ticket, ein neuer fehlerfreier Durchlauf schon (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0237, TC-0239, TC-0242: tickets for a perfect run and for all hearts, none for a second look` |
| TC-0243 | Fehler nachträglich zu korrigieren bringt kein Ticket (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0243, TC-0913: a corrected run earns none, and the summary says why` |
| TC-0244 | Auch eine fehlerfreie Prüfung bringt ein Ticket (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0245 | Arcade-Seite und Dashboard-Karte zeigen den Ticket-Stand nur bei eingeschalteten Tickets (#2889) | `frontend/src/pages/arcade/Arcade.test.tsx` :: `shows the ticket balance while the economy is on`<br>`frontend/src/pages/arcade/Arcade.test.tsx` :: `hides the balance when the ticket switch is off`<br>`frontend/src/components/dashboard/ArcadeCard.test.tsx` :: `shows the ticket balance while the economy is on (#2889)`<br>`frontend/src/components/dashboard/ArcadeCard.test.tsx` :: `hides the ticket line when the ticket switch is off (#2889)` |
| TC-0246 | Ein Ticket startet eine Runde des gesperrten Snake-Spiels, ohne Ticket fehlt der Knopf | `frontend/src/pages/arcade/Arcade.test.tsx` :: `a ticket plays one round of the locked snake`<br>`frontend/src/pages/arcade/Arcade.test.tsx` :: `no ticket button without a balance` |
| TC-0247 | Sind die Tickets aus, bietet die Arcade nur den Kauf mit XP und bereits Freigeschaltetes an (#2889) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0913 | Die Zusammenfassung nennt den Grund für ein ausbleibendes Ticket: ein Fehler, eine abgeschlossene Lektion oder ein volles Guthaben; sind Tickets oder Arcade aus, sagt sie nichts (#3216) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0243, TC-0913: a corrected run earns none, and the summary says why` |

### Bonus-Lektionen (#2890, Standard an, nur im Spielmodus) (TS-0036)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0249 | Der Schalter für Bonus-Lektionen ist anfangs an (#2890, #2959) | `frontend/src/components/settings/controls/motivation/playful/PlayfulArcadeBlock.test.tsx` :: `renders the switch ON by default` |
| TC-0250 | Eine Bonuslektion steht mit Abzeichen am Ende der Lektionsliste | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `sorts the bonus lesson last and locks it while the set is unfinished` |
| TC-0251 | Eine Bonus-Lektion ist bei unfertigem Set gesperrt und nennt die Bedingung (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0252 | Mit einem Stern in jeder regulären Lektion öffnet sich die Bonus-Lektion (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0253 | Ohne Bonus-Schalter oder ohne Spielmodus ist eine Bonus-Lektion ein normaler Link (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0254 | „Lernen starten“ öffnet die erste reguläre Lektion, nie die Bonus-Lektion (#2890) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0251, TC-0252, TC-0253, TC-0254: a bonus lesson waits for a star in every other lesson, and only in game mode` |
| TC-0255 | Eine noch gesperrte Bonus-Lektion verhindert die Blitzrunde nicht (#2888, #2890) | `frontend/src/components/content/FlashRoundCard.test.tsx` :: `unlocks with every REGULAR lesson finished despite an untouched bonus file` |

## Einstellungen und Lektionen erstellen

### Spielerische Übungs-Renderer (#2876, nur bei aktivem Spielmodus) (TS-0037)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0256 | Multiple Choice zeigt Kacheln in zwei Spalten; die gewählte ploppt, eine richtige hüpft, eine falsche schüttelt sich (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0257 | Das gewählte Wort hüpft in die Lücke, nach einem Wechsel erneut (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0258 | Ein neues Paar ploppt auf beiden Kacheln und hüpft, sobald es richtig ist (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0259 | Dieselben Antworten ergeben mit und ohne Spielmodus dieselbe Punktzahl (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |
| TC-0260 | Ohne Spielmodus gibt es weder Kacheln noch Bewegung; bei reduzierter Bewegung bleiben die Kacheln und stehen still (#2876) | `e2e/dexie/game-special-lessons.spec.ts` :: `TC-0256, TC-0257, TC-0258, TC-0259, TC-0260: game mode gives three exercises tiles and motion, and leaves their score alone` |

### Juice-Paket (#2874, nur bei aktivem Spielmodus) (TS-0038)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0261 | Ab zwei richtigen Antworten in Folge erscheint der Serien-Chip und hüpft bei jeder weiteren (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0262 | Eine falsche Antwort lässt den Chip verschwinden, zwei richtige bringen ihn zurück (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0263 | Eine richtige Antwort lässt ein „+1“ aufsteigen und verblassen, der Haken hüpft; bei einer falschen schüttelt sich das Kreuz (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0264 | In einer Lektion ab drei Schritten leuchten zwei Punkte bei einem und zwei Dritteln des Wegs auf (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0264: two checkpoints light up at one and two thirds of the way` |
| TC-0265 | Die Zusammenfassung nennt die beste Serie, aber erst ab zwei in Folge (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0261, TC-0262, TC-0263, TC-0265: a streak grows, breaks and starts again, and its best run stays` |
| TC-0266 | Eine Prüfung zeigt weder Serien-Chip noch „+1“ (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0244, TC-0247, TC-0266: a perfect exam earns one without showing its effects, and without the switch it buys no round` |
| TC-0267 | Ohne Spielmodus erscheint nichts davon; bei reduzierter Bewegung bewegt sich nichts und das „+1“ bleibt unsichtbar (#2874) | `e2e/dexie/game-rewards.spec.ts` :: `TC-0267: without game mode there is none of it, and with reduced motion nothing moves` |

### Lernen-Tab: fünf Bereiche (#2956) (TS-0039)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0268 | Einstellungen > Lernen ordnet die Karten in fünf Bereiche, jeder mit Überschrift und Beschreibung | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0269 | Lernen-Tab: Grundlagen enthält Lernprofil und danach weitere Ausgangssprachen (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0270 | Lernen-Tab: In der Lektion enthält fünf Karten in fester Reihenfolge (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0271 | Lernen-Tab: Vorlesen und Diktat fehlt ganz, wenn der Browser keine Sprachfunktion hat (#2956) | `frontend/src/pages/system/Settings.test.tsx` :: `omits the voice cluster without speech support and shows it with window.speechSynthesis stubbed (#2956)`<br>`frontend/src/pages/system/Settings.test.tsx` :: `places every Learning section inside its cluster (#2956)` |
| TC-0272 | „Nach der Lektion" enthält Wiederholung, Zusammenfassung und Fehler wiederholen; Intervall-Plan, Hinweis zu beherrschten Elementen und Link zur Lernmethode stehen in der Karte „Wiederholung" | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0273 | „Motivation und Routine" enthält Spielmodus, Feedback, Tägliche Missionen, Erinnerungen und zuletzt Gamification | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0274 | Auf dem Handy scrollen die Einstellungen nicht seitlich und Tabs und Deep-Link funktionieren (#2956) | `e2e/dexie/no-horizontal-scroll.spec.ts` :: `authenticated pages + settings tabs @ ${width}px`<br>`e2e/dexie/settings-tabs.spec.ts` :: `tabs work at 375px via the hamburger menu (mobile)`<br>`frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores an unknown ?section= value` |

### Spielmodus: Zusammenfassungskarte + Details (#2959) (TS-0040)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0275 | Die Spielmodus-Karte zeigt beide Schalter und zählt fünf von sieben Extras (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the section with the toggle off by default`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `renders the sound toggle and persists a change`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `the summary line counts the enabled extras`<br>`frontend/src/components/settings/controls/motivation/playful/usePlayfulExtras.test.ts` :: `counts the five ON defaults out of seven detail switches` |
| TC-0276 | Die Details zum Spielmodus sind zuerst eingeklappt und öffnen sich in drei Blöcke | `e2e/dexie/settings-sections.spec.ts` :: `TC-0276, TC-0278: the game mode details are folded, and grey while the game mode is off` |
| TC-0277 | Der Bereich mit den Spielmodus-Details bleibt nach dem Neuladen auf- oder eingeklappt (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `remembers the open state across mounts`<br>`frontend/src/components/settings/SettingsDisclosure.test.tsx` :: `persists the open state under the storage key`<br>`frontend/src/components/settings/SettingsDisclosure.test.tsx` :: `reads a persisted open state on mount` |
| TC-0278 | Bei ausgeschaltetem Spielmodus ist jedes Bedienelement in den Details ausgegraut, ein Hinweis nennt den Grund | `e2e/dexie/settings-sections.spec.ts` :: `TC-0276, TC-0278: the game mode details are folded, and grey while the game mode is off` |
| TC-0279 | Der Hauptschalter gibt die Spielmodus-Details sofort frei und sperrt sie wieder (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `toggling persists the pref and dispatches the change event`<br>`frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `enables them without reload when the master is switched on` |
| TC-0280 | Die Statuszeile zählt ein eingeschaltetes Extra sofort mit (#2959) | `frontend/src/components/settings/controls/motivation/PlayfulModeControl.test.tsx` :: `the summary line counts the enabled extras` |
| TC-0281 | Der Hinweis der geschlossenen Arcade führt in die Einstellungen zu „Motivation und Routine" | `e2e/dexie/settings-sections.spec.ts` :: `TC-0281: the notice of the closed arcade leads to the area of the game mode` |

### Teilen-Assistent - der Lektionsinhalt steht nie in der GitHub-Adresse (#3839) (TS-0141)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1010 | Teilen öffnet den GitHub-Editor mit Titel und Beschreibung, ohne Lektionstext in der Adresse (#3839) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |
| TC-1011 | Teilen lädt die Lektionsdatei herunter und zeigt, wie man sie einfügt (#3839) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |

### Tagesplan: Schalter und „Heutige Einheit starten" (#3852) (TS-0143)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1018 | Der Tagesplan ist in einem neuen Profil aus und fehlt auf dem Dashboard (#3852) | `e2e/dexie/daily-plan-start.spec.ts` :: `switch off (default): the dashboard shows no plan card`<br>`frontend/src/components/settings/controls/motivation/GamificationSettingsSection.test.tsx` :: `shows the daily plan switch off by default (#3852)` |
| TC-1019 | Der eingeschaltete Tagesplan zeigt Tagesziel und geplante Lektion auf dem Dashboard und bleibt nach dem Neuladen (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1019, TC-1024: the switched-on plan stays after a reload and drops a deferred set`<br>`frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans the next lesson of the started set and the due review` |
| TC-1020 | Die heutige Einheit startet mit der pausierten Lektion, auch wenn eine kürzere offen ist (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `starts with the paused lesson, even when a shorter lesson is planned`<br>`e2e/dexie/daily-plan-start.spec.ts` :: `switch on: the start button opens the paused lesson where it stopped` |
| TC-1021 | Passt keine Lektion ins Tagesziel, fehlt der Startknopf und die Lektionen stehen unter „Passt heute nicht“ (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `puts lessons that do not fit into overflow`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `shows no start button when nothing fits today` |
| TC-1022 | Ein Backup bringt den eingeschalteten Tagesplan in einen leeren Browser (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1022, TC-1027: a backup brings the switch and the share of new material to an empty browser` |
| TC-1023 | Nach einer abgeschlossenen Lektion steht die nächste des Sets im Tagesplan (#3852) | `frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans the next lesson of the started set and the due review`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `plans the next lesson of a started set and starts with it`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `respects already-spent time` |
| TC-1024 | Ein zurückgestelltes Set verschwindet aus dem Tagesplan und kommt nach dem Reaktivieren wieder (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1019, TC-1024: the switched-on plan stays after a reload and drops a deferred set`<br>`frontend/src/lib/daily-plan/load-daily-plan.modes.test.ts` :: `plans no lesson from the set once the learner defers it` |
| TC-1025 | Die Auswahl für neuen Stoff erscheint nur bei eingeschaltetem Tagesplan, vorgewählt ist Automatisch (#3852) | `frontend/src/components/settings/controls/motivation/GamificationSettingsSection.test.tsx` :: `offers the share of new material only while the plan is on (#3852)` |
| TC-1026 | Mit 50 % neuem Stoff kommt die Lektion in den Tagesplan, bei Automatisch füllen ihn die Wiederholungen (#3852) | `frontend/src/components/dashboard/DailyPlan.test.tsx` :: `leaves the lesson for tomorrow when reviews fill the budget automatically`<br>`frontend/src/components/dashboard/DailyPlan.test.tsx` :: `plans the lesson when the learner gives new material half the budget`<br>`frontend/src/lib/daily-plan/daily-plan.test.ts` :: `keeps a share of the budget for new lessons that reviews would otherwise fill` |
| TC-1027 | Ein Backup bringt den gewählten Anteil neuen Stoffs in einen leeren Browser (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1022, TC-1027: a backup brings the switch and the share of new material to an empty browser` |
| TC-1028 | An einem neuen Tag folgen die Tagesmissionen dem Plan: eine Lektion und das Tagesziel in Minuten (#3852) | `e2e/dexie/daily-plan-lifecycle.spec.ts` :: `TC-1028: on a new day the missions follow the plan`<br>`backend/tests/test_missions_plan_proposal.py` :: `test_proposal_creates_the_day` |
| TC-1029 | Bei nur einer Tagesmission bleibt die Lektions-Mission übrig (#3852) | `frontend/src/lib/missions/plan-missions.test.ts` :: `keeps the learner's mission count, the lesson mission first`<br>`frontend/src/lib/missions/load-todays-missions.test.ts` :: `keeps the learner's mission count` |
| TC-1030 | Ohne Tagesplan werden die Missionen wie bisher ausgelost (#3852) | `frontend/src/lib/missions/load-todays-missions.test.ts` :: `draws as before when the daily plan is off` |
| TC-1031 | Wird der Tagesplan mitten am Tag eingeschaltet, bleiben die Missionen dieses Tages (#3852) | `frontend/src/storage/gamification/missions-dexie.test.ts` :: `a proposal after the draw returns the drawn day`<br>`backend/tests/test_missions_plan_proposal.py` :: `test_a_proposal_after_the_draw_returns_the_drawn_day`<br>`frontend/src/lib/missions/load-todays-missions.test.ts` :: `reads the plan again on the next day` |

### Gamification im Bereich „Motivation und Routine" (#2962) (TS-0041)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0282 | Die Karte „Gamification" ist die letzte Karte des Lernen-Tabs, hinter einer dickeren Trennlinie, mit allen Bedienelementen | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0283 | Der Tab „Plugins" zeigt die installierten Plugins und das Lern-Repository, keine Gamification-Karte | `e2e/dexie/settings-sections.spec.ts` :: `TC-0283: the plugins tab shows the installed plugins and the learning repository, no gamification` |
| TC-0284 | Die Gamification-Karte gehört zum Bereich „Motivation und Routine" | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |
| TC-0286 | Am Handy passt die Gamification-Karte, nichts scrollt seitlich | `e2e/dexie/settings-sections.spec.ts` :: `TC-0286, TC-0297: on a phone the chips of the learning tab can be swiped, the bar scrolls away and the gamification card fits` |

### Daten-Tab: Bereichsleiste + Deep-Link (#3122) (TS-0042)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0287 | Einstellungen > Daten hat sechs Chips in fester Reihenfolge; oben auf der Seite leuchtet der erste, und jeder Bereich enthält seine Karten | `e2e/dexie/settings-sections.spec.ts` :: `TC-0287: the data tab has six chips in order, and each area holds its cards` |
| TC-0288 | Ein Chip im Daten-Tab holt seinen Bereich nach oben, auch den Bereich davor, ohne neuen Verlaufseintrag | `e2e/dexie/settings-sections.spec.ts` :: `TC-0288: a chip of the data tab brings its area to the top, also the area above, and adds no step to the history` |
| TC-0289 | Am Handy lassen sich die Chips im Daten-Tab wischen, und die Sicherung ist einen Tipp entfernt | `e2e/dexie/settings-sections.spec.ts` :: `TC-0289: on a phone the chips of the data tab can be swiped and the backup is one tap away` |
| TC-0290 | Ein Link zur Gefahrenzone öffnet den Daten-Tab dort, mit leuchtendem Chip, und bleibt dort, während die Karten darüber laden | `e2e/dexie/settings-sections.spec.ts` :: `TC-0290: a link opens the data tab at the danger zone and stays there, on a phone with its chip in view` |
| TC-0291 | Daten-Tab: Ein Bereich aus dem Lernen-Tab in der Adresse wird ignoriert (#3122) | `frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores a Learning section id on the Data tab: no Data chip, no scroll` |
| TC-0292 | Die Schlüssel-Knöpfe im KI-Tab führen zum Schlüsseltresor | `e2e/dexie/settings-sections.spec.ts` :: `TC-0292: the key buttons of the AI tab lead to the key vault` |
| TC-0293 | Im Daten-Tab folgt der leuchtende Chip dem Lesen, die Adresse ändert sich nicht | `e2e/dexie/settings-sections.spec.ts` :: `TC-0293: the lit chip of the data tab follows the reading, and the address stays as it is` |

### Lernen-Tab: Bereichsleiste + Deep-Link (#2961) (TS-0043)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0295 | Einstellungen > Lernen hat fünf Chips in fester Reihenfolge; oben auf der Seite leuchtet der erste | `e2e/dexie/settings-sections.spec.ts` :: `TC-0295, TC-0302: the learning tab has five chips, the lit one follows the reading, and the address stays as it is` |
| TC-0296 | Ein Chip im Lernen-Tab holt seinen Bereich nach oben, auch den Bereich davor, ohne neuen Verlaufseintrag | `e2e/dexie/settings-sections.spec.ts` :: `TC-0296: a chip of the learning tab brings its area to the top, also the area above, and adds no step to the history` |
| TC-0297 | Am Desktop bleibt die Leiste direkt unter der Kopfzeile; am Handy scrollt sie weg, und ihre Chips lassen sich wischen | `e2e/dexie/settings-sections.spec.ts` :: `TC-0297: on a desktop the bar stays right below the header`<br>`e2e/dexie/settings-sections.spec.ts` :: `TC-0286, TC-0297: on a phone the chips of the learning tab can be swiped, the bar scrolls away and the gamification card fits` |
| TC-0298 | Ein Link zu „Motivation und Routine" öffnet den Lernen-Tab dort; am Handy ist der Chip sichtbar | `e2e/dexie/settings-sections.spec.ts` :: `TC-0298: a link opens the learning tab at one area and stays there, on a phone with its chip in view` |
| TC-0299 | Lernen-Tab: Ein unbekannter Bereich in der Adresse wird ignoriert (#2961) | `frontend/src/pages/system/Settings.sections.test.tsx` :: `ignores an unknown ?section= value` |
| TC-0300 | Ein anderer Tab nimmt den Bereich aus der Adresse; zurück leuchtet der erste Chip, und nichts springt | `e2e/dexie/settings-sections.spec.ts` :: `TC-0300: another tab drops the area from the address, and the way back does not jump` |
| TC-0301 | Der Sprung gleitet; bei reduzierter Bewegung ist er sofort da | `e2e/dexie/settings-sections.spec.ts` :: `TC-0301: the jump glides, and with reduced motion it is there at once` |
| TC-0302 | Im Lernen-Tab folgt der leuchtende Chip dem Lesen, auch nach einem Chip-Klick; die Adresse ändert sich nicht | `e2e/dexie/settings-sections.spec.ts` :: `TC-0295, TC-0302: the learning tab has five chips, the lit one follows the reading, and the address stays as it is` |
| TC-0303 | Im Lernen-Tab sind Bereiche h2 und Karten h3; auf Tabs ohne Bereiche sind die Karten h2 | `e2e/dexie/settings-sections.spec.ts` :: `TC-0268, TC-0272, TC-0273, TC-0282, TC-0284, TC-0303: the learning tab sorts its cards into five described areas` |

### Zusammenfassung zählt Korrekturen mit (#2479) (TS-0044)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0305 | Nach der Korrekturrunde hat der Punktzahl-Balken einen gefüllten Teil für den ersten Versuch und einen schraffierten für die Korrekturen, mit Legende; Sterne und Botschaft folgen dem Endstand | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0306 | Die XP für die korrigierten Fehler werden angezeigt und einmal gutgeschrieben, auch nach dem Neuladen | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0307 | Ohne Korrektur bleibt der Ergebnisbalken einfarbig und ohne Legende, Sterne und Botschaft bleiben (#2479) | `frontend/src/components/lesson/summary/LessonSummary.correction.test.tsx` :: `stays single-segment with first-pass stars when nothing was corrected`<br>`frontend/src/pages/lesson/Lesson.test.tsx` :: `summary shows no confetti below 3 stars but still shows a message` |
| TC-0308 | Eine Prüfung behält nach der Korrekturrunde Punktzahl, Sterne und XP des ersten Durchgangs | `e2e/dexie/correction-round.spec.ts` :: `TC-0308: an exam keeps the result of the first pass` |

### TS-0045 „Warum du diese verpasst hast" zeigt die Frage (#2757)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0311 | Über jedem Fehler in der Zusammenfassung steht die gestellte Frage (#2757) | `frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `shows the question above the answer diff when the lesson resolves it (#2757)`<br>`frontend/src/lib/review/error-question.test.ts` :: `cloze: returns the sentence with the blank`<br>`frontend/src/lib/review/error-question.test.ts` :: `matching: returns the asked pair's left term for a canonical-text element_key` |
| TC-0312 | Bei einem falschen Paar steht der abgefragte Begriff als Frage, nie eine interne ID (#2757) | `frontend/src/lib/review/error-question.test.ts` :: `matching: resolves an opaque stable_id element_key to the pair's left term, never showing the id`<br>`frontend/src/lib/review/error-question.test.ts` :: `matching: returns the asked pair's left term for a canonical-text element_key`<br>`frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `shows the question above the answer diff when the lesson resolves it (#2757)` |
| TC-0313 | Lässt sich die Frage nicht ermitteln, erscheint der Fehler-Eintrag ohne Frage-Zeile (#2757) | `frontend/src/components/lesson/summary/SummaryExplanations.test.tsx` :: `keeps the answer-only rendering when the error's exercise is not in the lesson`<br>`frontend/src/lib/review/error-question.test.ts` :: `returns null when the error's exercise is not in the lesson (evicted content)` |

### Ein Fehler-Bereich, zugeklappt (#2496) (TS-0046)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0314 | In der ausführlichen Auswertung ist „Fehler ausbessern" zugeklappt, und kein Textfeld hat den Fokus | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0315 | „Jetzt ausbessern" öffnet die erste Übung und setzt den Fokus in die Lücke | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0316 | „Alle Übungen erneut" im aufgeklappten Bereich führt zu den fehlgeschlagenen Übungen | `e2e/dexie/correction-round.spec.ts` :: `TC-0314, TC-0315, TC-0316: the section waits folded, takes the focus once opened, and leads to the real exercises` |
| TC-0317 | Keine Karte unter den nächsten Schritten wiederholt die Fehler, und Enter nimmt die erste Karte | `e2e/dexie/correction-round.spec.ts` :: `TC-0317: no card repeats the mistakes, and Enter takes the first card` |
| TC-0318 | Sind alle Fehler korrigiert, sagt der Bereich das und zeigt keine Übung | `e2e/dexie/correction-round.spec.ts` :: `TC-0305, TC-0306, TC-0318: fixing every mistake fills the bar, the stars and the XP` |
| TC-0319 | Fehler, aus denen sich keine Schnellübung machen lässt, führen direkt zu „Alle Übungen erneut" | `e2e/dexie/correction-round.spec.ts` :: `TC-0319: mistakes no drill can be made of go straight to the exercises` |
| TC-0320 | Der Fehler-Bereich steht in der Standard-Reihenfolge vor den nächsten Schritten und bleibt umsortierbar (#2570) | `frontend/src/components/lesson/summary/LessonSummary.explanations-position.test.tsx` :: `default order: 'Why you missed these' renders directly above the correction round, which now precedes next_steps as the last content section`<br>`frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `Move-up reorders the list and persists the new order`<br>`frontend/src/components/lesson/summary/LessonSummary.sections.test.tsx` :: `renders the sections in a CUSTOM configured order (correction first)` |

### Korrekturrunde: Ergebnis bleibt stehen, dann Weiter (#3125) (TS-0047)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0321 | Eine richtige Übung färbt die Lücke grün und bleibt bis „Weiter" stehen | `e2e/dexie/correction-round.spec.ts` :: `TC-0321, TC-0322: a right drill stays until Continue, and the round can be skipped` |
| TC-0322 | Enter führt von einer geprüften Übung zur nächsten | `e2e/dexie/correction-round.spec.ts` :: `TC-0321, TC-0322: a right drill stays until Continue, and the round can be skipped` |
| TC-0323 | Eine falsche Übung färbt die Lücke rot und lässt die Lösung stehen, auch mit Auto-Weiter | `e2e/dexie/correction-round.spec.ts` :: `TC-0323: a wrong drill keeps the solution in view, also with auto-advance on` |
| TC-0324 | Mit eingeschaltetem Auto-Weiter zeigt die Korrekturrunde nach einer richtigen Antwort kurz den Erfolgsbalken und geht von allein weiter (#3125) | `frontend/src/components/settings/controls/lesson/InteractionControl.test.tsx` :: `flipping the $name toggle persists the new value under $key`<br>`frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `a correct answer auto-advances only with the lesson's auto-advance setting on (#3125)` |
| TC-0325 | Nach der letzten Korrekturübung führt „Weiter“ zur Abschlussmeldung mit der Zahl der richtig verbesserten Elemente (#3125) | `frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `completing a cloze calls recordBulk with the attempt + advances`<br>`frontend/src/components/exercises/feedback/CorrectionBlock.test.tsx` :: `a wrong answer holds with the reveal and a plain Continue, then moves on (#3125)` |

### Neue Übungstypen (seit v2.2.0, visuell + funktional) (TS-0048)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0327 | Multiple Choice: Auswahl, Rückmeldung und Eintrag für die Wiederholung (#1525) | `frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `radio semantics: picking a second option replaces the first`<br>`frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `grades a wrong pick 0/1 and shows verdicts (wrong + missed)`<br>`frontend/src/components/exercises/renderers/multiple-choice/MultipleChoiceExercise.test.tsx` :: `grades the correct pick 1/1 and emits raw_answer + one attempt` |
| TC-0328 | Beim Zuordnen gibt es „Meine Antworten“ und „Auflösen“ nur nach einem Fehler, nach einer richtigen Antwort weder in der Lektion noch in den anderen Durchläufen (#3140) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0328: matching offers the solution only after a mistake, in the lesson and in the other runs` |
| TC-0329 | Nach einer fehlerhaften Zuordnung gibt es die Ansichten Meine Antworten, Korrektur und Auflösen, und Korrektur ist zuerst aktiv (#3186, #3505, #3233, #3261) | `frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `offers three views and opens on 'Corrections' after a check with mistakes (#3505)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `shows the pairs as the learner formed them in 'My answers', ungraded (#3233)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `the --matching-pair-* palette carries no green (correct) hue (#3261)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `carries the grading in 'Corrections' (#3233)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `shows the correct partner under each mistake in 'Corrections' and switches back`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `'Try again' opens the next check with mistakes on 'Corrections' again (#3505)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.shuffle.test.tsx` :: `keeps the displayed left order in the solve view (#2872)` |
| TC-0330 | Die Korrektur beim Zuordnen ist als eigene Ansicht abschaltbar und wirkt sofort (#3186) | `frontend/src/components/settings/controls/lesson/MatchingResolveControl.test.tsx` :: `is checked by default (three post-check views)`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps the two-view layout with inline corrections when the setting is off`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `follows a live settings change while the exercise is open`<br>`frontend/src/components/exercises/renderers/matching/MatchingExercise.test.tsx` :: `keeps inline corrections when the mode hides the view toggle (exam)` |
| TC-0331 | Elemente lassen sich in Kategorien sortieren; nach der Prüfung bleiben Element und Korrektur in ihrer Spalte (#2771) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0331, TC-0332: sorted items stay in their column after the check, and the solution sorts them right` |
| TC-0332 | Nach einem Fehler zeigt „Auflösen“ jede Kategorie mit ihren richtigen Elementen, die eigenen Treffer sind markiert (#2772) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0331, TC-0332: sorted items stay in their column after the check, and the solution sorts them right`<br>`frontend/src/components/exercises/renderers/categorization/CategorizationExercise.test.tsx` :: `retry from the solve view returns to the interactive grid` |
| TC-0333 | In der Fehlerkorrektur-Übung findet man das falsche Wort und korrigiert es (#1579) | `frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `grades right pick + canonical correction as correct with SRS attempt + raw_answer`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `wrong pick marks the picked token wrong and the real error as missed`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `right pick + wrong correction is wrong and shows the canonical solution` |
| TC-0334 | Die Auflösung der Fehlerkorrektur zeigt das falsche Wort durchgestrichen neben dem richtigen (#2803) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0334: the solution of a corrected sentence shows where the mistake was`<br>`frontend/src/components/exercises/renderers/error-correction/ErrorCorrectionExercise.test.tsx` :: `my-answer returns to the graded tokens; retry resets the view` |
| TC-0335 | Leseverständnis zeigt den Text und alle Fragen dazu | `frontend/src/components/exercises/renderers/reading-comprehension/ReadingComprehensionExercise.test.tsx` :: `renders prompt, passage, and one control block per question`<br>`frontend/src/components/exercises/renderers/reading-comprehension/ReadingComprehensionExercise.test.tsx` :: `scores per question and reports the SRS fan-out + raw_answer` |
| TC-0336 | Das Leseverständnis markiert die richtige und die gewählte Antwort mit Zeichen und Text, lesbar in allen Themes (#2633) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0336, TC-0348: a reading text keeps its code and lines, and the right answer is marked readably in every theme` |
| TC-0337 | Das benotete Quiz vergibt Punkte und zeigt bestanden oder nicht bestanden an | `frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `full marks: passes, reports points score + per-question SRS + raw_answer`<br>`frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `partial credit: 7/9 points still passes, wrong question shows its solution`<br>`frontend/src/components/exercises/renderers/graded-quiz/GradedQuizExercise.test.tsx` :: `failing quiz: below threshold shows data-result failed` |
| TC-0338 | Das Diktat spielt den Clip ab und unterscheidet richtig, knapp daneben und falsch (#1881) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0338, TC-0342: a clip plays before the answer, and dictation tells a near miss from a wrong one` |
| TC-0339 | Ein eingebettetes Bild erscheint ohne Netz und wird beschrieben; ein Bild auf einem fremden Server wird abgelehnt (#2095) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0339: an embedded image is described offline, and its words stay secret`<br>`frontend/src/lib/exercises/payload/image-description.test.ts` :: `rejects a remote http(s) URL image (offline-first)`<br>`frontend/src/components/exercises/renderers/image-description/ImageDescriptionExercise.test.tsx` :: `never renders a remote URL image (offline-first)` |
| TC-0341 | Ein Satz lässt sich aufnehmen, anhören und neu aufnehmen; an der Speichergrenze fällt die älteste Aufnahme weg (#2841) | `e2e/dexie/speak-and-record.spec.ts` :: `TC-0341: a sentence is recorded, played back and recorded again`<br>`frontend/src/storage/lessons/speech-recordings-dexie.test.ts` :: `evicts the OLDEST row (by recorded_at) once a save exceeds the cap`<br>`frontend/src/components/exercises/renderers/speak-and-record/SpeakAndRecordExercise.test.tsx` :: `clears the eviction message once the learner records again` |
| TC-0342 | Der Clip einer Karte lässt sich vor einer Freitext- und einer Zuordnungsaufgabe abspielen (#1687) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0338, TC-0342: a clip plays before the answer, and dictation tells a near miss from a wrong one` |
| TC-0343 | Aufgaben mit Variablen ziehen je Durchgang neue Zahlen, behalten sie im Durchgang und nehmen ein Ergebnis in der Toleranz an, auch mit Dezimalkomma (#3109) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0343: an exercise with variables draws new numbers per run, keeps them in the run and accepts a close result` |
| TC-0344 | Schritte lassen sich per Tippen, Pfeil, Taste und Ziehen ordnen, und nur die genaue Reihenfolge zählt (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0344, TC-0345: steps are ordered by tap, arrow and drag, and the result marks every position`<br>`frontend/src/components/exercises/renderers/ordering/OrderingExercise.test.tsx` :: `try-again resets the placed tiles` |
| TC-0345 | Die Auswertung einer Reihenfolge markiert jede Position und zeigt nach einem Fehler die Lösung, nicht in der Prüfung, auf dem Handy umgebrochen (#3260) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0344, TC-0345: steps are ordered by tap, arrow and drag, and the result marks every position`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345: long steps wrap inside the result on a phone`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345, TC-0347: an exam shows neither the marks nor the solution` |
| TC-0346 | Code-Zeilen brauchen den richtigen Platz und die richtige Einrückung, und die Einrückung wandert mit der Zeile (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0346, TC-0347: code lines need their place and their indent, and the result names what is wrong`<br>`frontend/src/components/exercises/renderers/parsons/ParsonsExercise.test.tsx` :: `try-again resets placement and indents` |
| TC-0347 | Die Auswertung einer Code-Reihenfolge nennt je falscher Zeile den Grund und zeigt die Lösung, nicht in der Prüfung (#3218) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0346, TC-0347: code lines need their place and their indent, and the result names what is wrong`<br>`e2e/dexie/extension-exercises.spec.ts` :: `TC-0345, TC-0347: an exam shows neither the marks nor the solution` |
| TC-0348 | Ein Lesetext behält Absätze, Zeilenumbrüche und scrollbaren Code (#3217) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0336, TC-0348: a reading text keeps its code and lines, and the right answer is marked readably in every theme` |
| TC-0349 | Die Zonen eines Bildes sind bis zur Prüfung unsichtbar; danach ist die richtige grün, eine falsche Wahl rot (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0349: the zones of an image stay hidden until the check, then the right one is green`<br>`frontend/src/components/exercises/renderers/hotspot/HotspotExercise.test.tsx` :: `try-again clears the selection` |
| TC-0350 | Im Ersteller lassen sich Reihenfolge, Code und Bild mit Zonen anlegen; „Speichern“ bleibt gesperrt, bis die Aufgabe vollständig ist (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0350, TC-0351: the creator writes an order, code and an image with drawn zones, and saves only what is complete`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when fewer than 2 lines remain` |
| TC-0351 | Zonen lassen sich als Rechteck oder Kreis auf dem Bild einzeichnen; wer das Bild verlässt, bricht ab (#3110) | `e2e/dexie/extension-exercises.spec.ts` :: `TC-0350, TC-0351: the creator writes an order, code and an image with drawn zones, and saves only what is complete` |

### Set erneut durcharbeiten - zweiter Durchgang (#2125, EXP-051) (TS-0049)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0352 | „Erneut durcharbeiten“ gibt es nur bei einem abgeschlossenen Set (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0353 | Die Rückfrage vor einem neuen Durchgang sagt, dass der vorherige bleibt, und nennt keine Löschmengen (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0354 | Ein bestätigter neuer Durchgang stellt das Set auf „Aktiv“, jede Lektion beginnt neu, und frühere Ergebnisse bleiben (#2125, #4508) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0355 | Ein abgebrochener neuer Durchgang ändert nichts (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup` |
| TC-0356 | Die Wiederholungen eines neuen Durchgangs beginnen leer; die Karten des ersten tauchen nicht auf (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `the review queue only sees the active run` |
| TC-0357 | Beim Löschen eines Sets mit Fortschritt verschwinden alle seine Durchgänge (#1819) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the planned learner data`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `deleting a set removes all of its runs and rows`<br>`backend/tests/test_set_runs.py` :: `test_deleting_a_set_sweeps_all_runs` |
| TC-0359 | Beide Durchgänge überstehen Sichern, Löschen und Wiederherstellen; Daten ohne Durchgang zählen als der erste (#2125) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0352, TC-0353, TC-0354, TC-0355, TC-0356, TC-0359: a finished set starts a new run, and both runs survive a backup`<br>`frontend/src/storage/lessons/set-runs-dexie.test.ts` :: `legacy rows with no run row read as the active run` |

### Als Kopie bearbeiten - heruntergeladene Sets forken (#2654, EXP-046) (TS-0050)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0360 | „Als Kopie bearbeiten“ steht im Menü eines heruntergeladenen Sets an erster Stelle (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0361 | Die Rückfrage vor einer Kopie sagt, dass das Original bleibt und die Kopie ohne Lernfortschritt startet (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0362 | Eine abgebrochene Kopie legt kein Set an (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0363 | Eine bestätigte Kopie öffnet sich im Lektionseditor mit dem Inhalt des Originals (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0364 | Die Kopie steht unter „Meine Lektionen“, und das Original bleibt, wie es war (#2654) | `e2e/dexie/set-runs-and-copies.spec.ts` :: `TC-0360, TC-0361, TC-0362, TC-0363, TC-0364: a downloaded set opens in the editor as an own copy, and the original stays` |
| TC-0365 | Eine zweite Kopie desselben Sets bekommt eine eigene Kennung (#2654) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `escalates to -copy-2 when the learner already forked this set once` |

### Abstammung beim Fork - „Eigene Bearbeitung"-Badge + „basiert auf"-Credit (#2655, EXP-046) (TS-0051)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0367 | Ein als Kopie bearbeitetes Set mit Autoren-Credit trägt das Abzeichen für die eigene Bearbeitung (#2655) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `#2655 — synthesizes attribution from a lesson's contributed_by when the source set has none`<br>`frontend/src/hooks/content/useEditAsCopy.test.ts` :: `forks the set (origin imported, id suffixed -copy like the other fork paths) and hands off to onForked`<br>`frontend/src/lib/content/repo-export.dexie.test.ts` :: `exports no lesson file with the origin marker %s as domain`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |
| TC-0368 | Eine Kopie nennt den Autor, auf dem sie beruht, als ungeprüfte Angabe (#2655) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0368: a copy names its author as an unchecked claim` |
| TC-0369 | Eine Kopie ohne Autoren-Credit zeigt das Abzeichen, aber keine Herkunftszeile (#2655) | `frontend/src/hooks/content/useEditAsCopy.test.ts` :: `forks the set (origin imported, id suffixed -copy like the other fork paths) and hands off to onForked`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the badge without a credit line when a fork carries no attribution` |
| TC-0370 | Eine eigene Lektion zeigt weder das Kopie-Abzeichen noch eine Credit-Zeile (#2655) | `frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows neither badge nor credit line for a non-forked (own) lesson` |
| TC-0371 | Eine importierte Lektion mit Autoren-Credit zeigt Abzeichen und Herkunftszeile (#2655) | `frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `#2655 — synthesizes attribution from an imported lesson's contributed_by credit`<br>`frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `previews a valid file then imports it with origin 'imported'`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |
| TC-0372 | Eine Kopie der Kopie behält den Autoren-Credit, die Herkunftskette bleibt begrenzt (#2655) | `frontend/src/pages/lesson/CreateLesson.test.tsx` :: `#2655 — Save-as-copy carries the edited set's attribution forward`<br>`frontend/src/lib/content/lesson/fork/fork-provenance.test.ts` :: `bounds an over-long derived_from chain to 8 entries, keeping the origin`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `#2655 — shows the 'Your edit' badge + basiert-auf credit line on a forked set` |

### Teilen-Assistent - Hinweis + Entfernen für mitgereiste Fremd-Credits (#2656, EXP-046) (TS-0052)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0374 | Beim Teilen einer eigenen, nie kopierten Lektion erscheint kein Hinweis auf fremde Urheber (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `shows no disclosure when neither the set nor the lesson carries a foreign credit` |
| TC-0375 | Beim Teilen einer kopierten Lektion nennt ein Hinweis den Urheber aus den Set-Angaben (#2656, #2655) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `shows a disclosure naming the set-level attribution author` |
| TC-0376 | Fehlt die Urheberangabe im Set, nennt der Hinweis beim Teilen den Namen aus der Lektion (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `falls back to the lesson's contributed_by when the set carries no attribution` |
| TC-0377 | Ohne Klick auf „Credits entfernen“ bleibt der fremde Name im geteilten Inhalt (#2656) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `the foreign credit travels with the share by default (silent-travel gap closed by disclosure, not by dropping it)` |
| TC-0378 | Entfernte Credits stehen nicht mehr in der geteilten Datei (#2656) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |
| TC-0379 | Der eigene Name ersetzt den Namen des Originalautors in der geteilten Datei (#2656) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0378, TC-0379, TC-1010, TC-1011: sharing opens GitHub without the lesson in the address, and the author's name goes along or not` |

### TS-0128 Teilen-Assistent - Niveau für Sets, die keine Sprache lehren (#3356)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0934 | Ein Wissens-Set ohne Niveau zeigt beim Teilen „Kein Niveau“ und lässt sich ohne Fehler weiterführen (#3356) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `keeps a stored 'none' level as no level and lets the set continue` |
| TC-0935 | Ein Wissens-Set darf ohne Niveau geteilt werden, ein Sprach-Set verlangt eines (#3356) | `frontend/src/components/content/share/ShareWizard.test.tsx` :: `lets the author clear the level of a knowledge set and continue`<br>`frontend/src/components/content/share/ShareWizard.test.tsx` :: `blocks Continue when no CEFR level is selected` |

### Fortschrittsbericht als Markdown/PDF in der UI-Sprache (#3426) (TS-0129)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0938 | Der Fortschrittsbericht als Markdown ist in der UI-Sprache geschrieben (#3426) | `e2e/dexie/interface-language.spec.ts` :: `TC-0938, TC-0939: the progress report and a session report are written in the language of the interface` |
| TC-0939 | Der gedruckte Sitzungsbericht nennt Rollen, Bewertung und Schritte in der UI-Sprache (#3426) | `e2e/dexie/interface-language.spec.ts` :: `TC-0938, TC-0939: the progress report and a session report are written in the language of the interface`<br>`frontend/src/lib/export/pdf-generator.test.ts` :: `page language %j gives %j` |
| TC-0940 | Der deutsche Bericht nennt die Lernschritte so wie die App | `frontend/src/lib/export/markdown-renderer.test.ts` :: `labels a step with the catalog's cycle-step label` |

### Import/Export von Lektionen/Sets (#1672 / #1681 / #1685-Haertung) (TS-0053)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0381 | Eine Lektionsdatei zeigt Titel, Sprache, Lektionen und Übungen vor dem Import (#3395) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0382 | Eine Set-Datei zeigt vor dem Import die richtige Zahl der Lektionen (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0383 | Beim Import mit gleichem Namen wird gefragt statt überschrieben, und die Kopie bekommt eine neue Kennung und den Titelzusatz „(Kopie)“ (#1672) | `frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `asks to overwrite / copy / cancel on a name collision (#1672)`<br>`e2e/dexie/lesson-import-export.spec.ts` :: `round-trip: save-as-file then re-import, with the collision dialog` |
| TC-0384 | Beim Überschreiben wandern die Fehler zur korrigierten Antwort mit (#2592); der Import fragt auch, solange die Liste noch lädt | `e2e/dexie/import-and-share.spec.ts` :: `TC-0384, TC-0386: a corrected answer keeps its mistakes when the set is overwritten, and a copy starts without them`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `asks before it replaces an own set while the list is still loading` |
| TC-0385 | Lässt sich Lernfortschritt beim Überschreiben nicht sicher zuordnen, sagt die App das (#2592) | `frontend/src/components/content/lessons/ImportLessonModal.carry-over.test.tsx` :: `reports an unresolvable row instead of dropping it in silence`<br>`frontend/src/lib/content/lesson/import-remap.test.ts` :: `reports an uncertain remap instead of staying silent` |
| TC-0386 | Eine Kopie startet ohne Lernfortschritt, das Original behält seinen (#2592) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0384, TC-0386: a corrected answer keeps its mistakes when the set is overwritten, and a copy starts without them` |
| TC-0387 | Eine Set-Datei mit einer kaputten Lektion importiert die guten und nennt die Zahl der übersprungenen (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0388 | Ein Set mit nur kaputten Lektionen ergibt einen klaren Fehler statt eines Absturzes (#1672) | `frontend/src/lib/content/lesson/fork/lesson-import.test.ts` :: `fails all-or-nothing when every lesson is invalid`<br>`frontend/src/components/content/lessons/ImportLessonModal.test.tsx` :: `shows a specific error for an invalid file and disables Import` |
| TC-0389 | Eine Datei über 5 MiB, abgeschnittenes JSON und ein kaputtes ZIP werden mit Grund abgelehnt (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0381, TC-0382, TC-0387, TC-0389: a file shows what is in it before the import, and a broken one says why it is refused` |
| TC-0390 | Eine exportierte Lektion ist nach dem Import dieselbe (#1672) | `e2e/dexie/import-and-share.spec.ts` :: `TC-0390: an exported lesson is the same after its import` |
| TC-0391 | Eine selbst erstellte Lektion lässt sich als Datei speichern und wieder einlesen (#1672) | `e2e/dexie/lesson-import-export.spec.ts` :: `round-trip: save-as-file then re-import, with the collision dialog` |
| TC-1077 | Fehlt das Ende einer eingefügten Antwort oder ist sie fehlerhaft, sagt die App es, gibt eine Meldung für die KI mit und nimmt die korrigierte Antwort im selben Feld (#4370) | `frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `says that a cut off answer is incomplete`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `copies a message with the reason for the AI`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `keeps the field while the learner replaces a broken text` |
| TC-1078 | Mehrere Lektionen in einer eingefügten Antwort werden ein Set, alle mit eigener Kennung und in ihrer Reihenfolge (#4370) | `frontend/src/lib/content/lesson/fork/pasted-lesson.test.ts` :: `puts several lessons of one answer into one set, in their order`<br>`frontend/src/lib/content/lesson/fork/pasted-lesson.test.ts` :: `numbers a repeated lesson id, so that no lesson replaces another`<br>`frontend/src/components/content/lessons/ImportLessonModal.paste.test.tsx` :: `names every lesson when the answer holds several` |
| TC-1079 | Eine eingefügte Tabelle geht mit ihrem Inhalt weiter zu „Tabelle importieren“, ein Fließtext zu „Lektion erstellen“ (#4370) | `frontend/src/components/content/ImportActionsPanel.test.tsx` :: `hands a table pasted into Import Lesson to Import table (#4370)`<br>`frontend/src/components/content/ImportActionsPanel.test.tsx` :: `hands a pasted running text to Create a lesson (#4370)`<br>`frontend/src/pages/lesson/CreateLesson.book.test.tsx` :: `opens the book path with a text pasted into Import Lesson (#4370)` |

### Create-Lesson-Wizard (`/create-lesson`, v2.3.0) (TS-0054)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0392 | Der Lektions-Assistent beginnt mit dem Titel; die Vorlagen bleiben zugeklappt und nennen die aktuelle Wahl (#2755) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0392, TC-0397: the title comes first and is required, and the templates stay folded behind it` |
| TC-0393 | Aus einem Text wird eine Lektion: Die KI schreibt die Theorie in eigenen Worten und erzeugt Übungen; ohne Schlüssel steht ein Hinweis (#1745) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0393, TC-0396: a text becomes a lesson in other words, with explanations only when asked for`<br>`e2e/dexie/lesson-creator.spec.ts` :: `book-text path: entry -> paste + book fields -> no-key notice (#1743)` |
| TC-0396 | Erklärungen entstehen nur, wenn angehakt, für einen Text und für mehrere Kapitel, und das Häkchen wird nicht gemerkt (#2992) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0393, TC-0396: a text becomes a lesson in other words, with explanations only when asked for`<br>`frontend/src/lib/ai/generation/generate-exercises.test.ts` :: `raises the reply cap and forwards the opt-in when explanations are requested (#2992)` |
| TC-0397 | Eine Lektion aus einem Text braucht einen Titel, bevor der Textschritt öffnet (#1946) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0392, TC-0397: the title comes first and is required, and the templates stay folded behind it`<br>`frontend/src/pages/lesson/CreateLesson.book.test.tsx` :: `runs the full book path with a title and saves successfully (regression)` |
| TC-0399 | Ein Text wird aus einer EPUB-, Word-, Text- oder Markdown-Datei geladen; eine kaputte oder zu große wird benannt (#1927) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0399, TC-0401: the chapters of a file become one lesson each, in the order of the file, without the preface`<br>`frontend/src/lib/content/book-upload/parse-book-file.test.ts` :: `routes .txt files to the text parser (single section)`<br>`frontend/src/lib/content/book-upload/epub-parser.test.ts` :: `parses an EPUB3: spine order, nav-doc titles, block text`<br>`frontend/src/lib/content/book-upload/text-parser.test.ts` :: `returns one whole-text section when no ATX headings exist` |
| TC-0400 | Eine Word-Datei wird an ihren Überschriften geteilt, auch an deutschen; ohne Überschriften ist sie ein Abschnitt (#1927) | `frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `splits at styles.xml-declared outlineLvl-0 headings (English styleIds)`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `detects German localized styleIds (berschrift1) via the regex fallback`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `degrades an unstyled document to one whole-document section`<br>`frontend/src/lib/content/book-upload/docx-parser.test.ts` :: `rejects a non-zip payload as invalid_docx` |
| TC-0401 | Aus mehreren Kapiteln wird je eine Lektion, in der Reihenfolge der Datei; ein misslungenes wird genannt, und ein Vorwort ist nicht angehakt (#1949, #2173) | `e2e/dexie/lesson-from-text.spec.ts` :: `TC-0399, TC-0401: the chapters of a file become one lesson each, in the order of the file, without the preface`<br>`frontend/src/components/create-lesson/book/BookFileUpload.test.tsx` :: `deselects heuristic front/back-matter but keeps it visible + checkable`<br>`e2e/dexie/lesson-creator.spec.ts` :: `book-text path: file upload -> section picker fills the text field (#1927/#1949)`<br>`frontend/src/components/create-lesson/book/BookTextStep.test.tsx` :: `does not batch-generate when no key is set (#1949)`<br>`frontend/src/lib/ai/generation/generate-book-lessons.test.ts` :: `reports progress per section (1-based, with the title)` |
| TC-0405 | Eine eigene Lektion öffnet sich mit ihrem Inhalt im Assistenten; gespeichert wird an Ort und Stelle oder als Kopie ohne Lernfortschritt; eine Analyse-Lektion führt zu ihrem Import (#1740, #2201) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0405, TC-0406: a corrected answer is saved into the same lesson and keeps its review card; a copy starts without progress`<br>`frontend/src/hooks/content/set-actions/useSetNavigation.test.ts` :: `editing %s opens the right page` |
| TC-0406 | Eine korrigierte Antwort behält ihre Wiederholungskarte, im Browser und auf dem Server (#2519) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0405, TC-0406: a corrected answer is saved into the same lesson and keeps its review card; a copy starts without progress`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key` |
| TC-0407 | Eine generierte Lektion aus Standardtypen lässt sich wieder öffnen, besteht die Strukturprüfung und wird gespeichert, auch so, wie der Server-Modus sie liefert (#1919) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0407: a generated lesson of core types can be opened again and saved`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `re-building a reopened core lesson validates (no ext_payload error)` |
| TC-0408 | Eine Lektion ohne Karten öffnet direkt ihre Übungen und behält beim Speichern ihren Text (#1967) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0408, TC-0409: a lesson without cards opens its exercises directly and can be saved with only two`<br>`frontend/src/lib/content/lesson/edit/kept-lesson-parts.test.ts` :: `saves an unchanged lesson with the same steps in the same order`<br>`frontend/src/lib/content/lesson/edit/kept-lesson-parts.test.ts` :: `keep the fields the creator does not show` |
| TC-0409 | Eine Lektion mit weniger als fünf Übungen lässt sich bearbeiten und speichern; das Öffnen ändert nichts (#1970) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0408, TC-0409: a lesson without cards opens its exercises directly and can be saved with only two` |
| TC-0410 | Die Lektionen eines Sets werden einzeln gewählt und gespeichert; die anderen und der Titel des Sets bleiben (#1971) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0410, TC-0411: the lessons of a set are edited one at a time, on the same step, and the others stay`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `a single-lesson set shows no picker`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `saving lesson B preserves the set title and both lessons` |
| TC-0411 | Der Wechsel zu einer anderen Lektion behält den Schritt, auch bei einer Lektion ohne Übungen (#2061) | `e2e/dexie/create-lesson-edit.spec.ts` :: `TC-0410, TC-0411: the lessons of a set are edited one at a time, on the same step, and the others stay`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `keeps the review step (step 3) when switching lesson (#2061)`<br>`frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `switching to a lesson with no exercises stays on the step (#2061)` |
| TC-0412 | Eine Lektion behält beim Bearbeiten und Kopieren ihre Buchangabe, und eine ohne bekommt keine (#1989) | `frontend/src/pages/lesson/CreateLesson.book-block-preserve.test.tsx` :: `preserves the set-level book block when re-saving an edited book lesson`<br>`frontend/src/pages/lesson/CreateLesson.book-block-preserve.test.tsx` :: `does not fabricate a book block for a lesson that never had one`<br>`frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `preserves the source entry's book block onto the copy (#1989)`<br>`frontend/src/components/lesson/steps/LessonResources.test.tsx` :: `auto-inserts the set book as the first media item (#769)` |
| TC-0413 | Alte englische Anweisungen werden beim Bearbeiten übersetzt und erst beim Speichern übernommen (#1860) | `e2e/dexie/prompt-migration.spec.ts` :: `migrates on edit-load, persists only on save`<br>`frontend/src/lib/content/lesson/exercise/legacy-prompt-migration.test.ts` :: `leaves a user-set divergent prompt untouched (even if English)` |
| TC-0414 | Eigene Lektionen werden zu einem neuen oder in ein bestehendes Set kombiniert; die Originale bleiben, und gemischte Sprachen warnen nur (#1741) | `e2e/dexie/combine-lessons.spec.ts` :: `select two own lessons -> combine into a new set, originals kept`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `appends to an EXISTING set, keeping its metadata + own lessons`<br>`frontend/src/components/content/lessons/CombineLessonsDialog.test.tsx` :: `blocks confirm until a new-set title is entered`<br>`frontend/src/components/content/lessons/CombineLessonsDialog.test.tsx` :: `shows a non-blocking hint when the selection is mixed` |
| TC-0415 | Gleiche Lern- und Muttersprache zeigt nur einen Hinweis und blockiert das Speichern nicht (#1721, #1730) | `frontend/src/pages/lesson/CreateLesson.test.tsx` :: `shows a non-blocking same-language hint (not an error) when they match`<br>`frontend/src/pages/lesson/CreateLesson.test.tsx` :: `runs a full same-language wizard end to end and saves` |
| TC-0416 | Ein Bereich, der keine Sprache ist, hat eine Inhaltssprache und braucht kein Niveau; die Lektion speichert ihn und öffnet wieder damit (#1716) | `frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `language domain shows the source/target pair, not a content language`<br>`frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `knowledge domain collapses to a single content language + level`<br>`frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `knowledge domain shows the domain hint, not the same-language hint`<br>`frontend/src/lib/content/lesson/lesson-draft.test.ts` :: `editing the content language mirrors it across the pair (knowledge)`<br>`frontend/src/lib/content/lesson/lesson-draft.test.ts` :: `switching back to language restores a CEFR default when level was cleared`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `leaves no domain field for the default language domain`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `round-trips a stamped domain back into the wizard draft on edit` |
| TC-0417 | Die Prüfliste vor dem Speichern hat vier Punkte, und ein Paar aus zweimal derselben Sprache gilt als gültig (#1929, #3389) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `renders four local checklist rows (the language-pair row restored)`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows the row as passing for a valid pair`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `lists the engine's quality minimums apart from the local rows`<br>`frontend/src/lib/content/lesson/draft-to-lesson.test.ts` :: `checkDraft keeps a same-language pair a VALID pair (#1929)` |
| TC-0418 | Schlägt die Prüfung der Lektionsstruktur fehl, wird der konkrete Grund genannt (#1724) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows the concrete reason for a genuine validation failure` |
| TC-0419 | Ein interner Fehler bei der Strukturprüfung wird als Problem der App erklärt und lässt sich melden (#2384) | `frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `explains an internal error as an app bug, not bad user content`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `offers a report link carrying the technical detail` |
| TC-0420 | Die Vorlagen-Karten zeigen auch offline lesbare Titel, und die gewählte Karte ist als ausgewählt markiert (#1674, #1756) | `frontend/src/components/create-lesson/MetadataStep.test.tsx` :: `renders readable template titles, not the bare template id`<br>`frontend/src/pages/lesson/CreateLesson.test.tsx` :: `marks the clicked template card as selected (#1756)` |
| TC-0421 | Die erweiterten Übungstypen entstehen in einem eigenen Ablauf, lassen sich nur vollständig speichern und sind spielbar (#1852, #1887, #2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson`<br>`e2e/dexie/extension-wizard.spec.ts` :: `authors categorization + error-correction and plays them`<br>`frontend/src/components/create-lesson/ExtensionSteps.test.tsx` :: `offers every wizard extension type in the picker (incl. dictation)`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when a category name is blank`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when no accepted correction exists`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `disables Save when points are not positive` |
| TC-0422 | Das Diktat steht als eigener Typ in der Übungsauswahl und ergibt eine spielbare Lektion (#1895) | `e2e/dexie/lesson-creator.spec.ts` :: `dictation via the core type picker -> saves + plays (#1895)`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `offers Diktat as a 7th type in the picker`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `a freshly added dictation exercise cannot be saved empty`<br>`e2e/dexie/exercise-manual-mc.spec.ts` :: `manual add opens the editor; incomplete blocks step 4` |
| TC-0423 | Die Auswahl zeigt die Erweiterungstypen als eigene Gruppe, jeden Typ einmal; ein gewählter wird gespeichert und spielt auch nach dem Neuladen (#2508, #2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0423: the picker offers the extension types as a group of their own, and one chosen there is kept` |
| TC-0424 | Ein Diktat nimmt eine hochgeladene Aufnahme oder einen Pfad; falsches Format und zu große Datei werden abgelehnt, die Aufnahme lässt sich entfernen und spielt aus der Lektion heraus (#1911) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson` |
| TC-0426 | Sprechen und Aufnehmen braucht einen Satz, aber keinen Ton, und die Lektion liest ihn vor oder spielt den eigenen Clip (#2817) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0421, TC-0424, TC-0426: each extension type is saved only when complete and plays, with an uploaded clip inside the lesson`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `saves with no audio at all — this extension is ungraded, audio is optional`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `shows no conversion control for a non-convertible extension type`<br>`frontend/src/components/exercises/renderers/speak-and-record/SpeakAndRecordExercise.test.tsx` :: `plays the authored reference clip via ListenFirstAudio when present`<br>`e2e/dexie/speak-and-record.spec.ts` :: `TC-0341: a sentence is recorded, played back and recorded again` |
| TC-0428 | Die Reiterleisten bleiben auf dem Telefon einzeilig, hochkant und quer, jeder Reiter ist mindestens 44 px hoch, ab 640 px größer, und lässt sich per Tastatur bedienen (#3012) | `e2e/dexie/tab-bars-single-line.spec.ts` :: `TC-0428: tabs are big enough to tap, larger from 640 px on, and work by keyboard` |
| TC-0429 | Mit eigener Lektion bietet „Meine Lektionen“ eine neue an, auch beim Zusammenfassen; auf dem Telefon sind beide Knöpfe mindestens 44 px hoch und lassen die Überschrift frei (#3007) | `e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0429, TC-0430: My Lessons offers a new lesson, and editing opens as a page of its own` |
| TC-0430 | „Erstellen“ ist ein Reiter unter „Inhalte“; die alte Adresse und das Dashboard führen dorthin, sein Platz lässt sich ändern, und Bearbeiten bleibt eine eigene Seite (#3006) | `e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0430: the creator is a tab of its own, every way leads there, and its place can be changed`<br>`e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0430: a custom order from before the tab existed gets it at the end`<br>`e2e/dexie/create-lesson-entry.spec.ts` :: `TC-0429, TC-0430: My Lessons offers a new lesson, and editing opens as a page of its own` |
| TC-0432 | Eine Multiple-Choice-Übung wird über ihren Optionen zwischen einer und mehreren richtigen Antworten umgeschaltet (#1888) | `e2e/dexie/mc-single-multi-toggle.spec.ts` :: `default single = radios; multiple = checkboxes; switch-back collapses`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `shows the mode control BEFORE the first option row (#1888 discoverability)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `opens an existing multi-answer exercise with 'multiple' selected, unchanged` |
| TC-0433 | Eine Erklärung wird im Übungseditor geschrieben, nach der Antwort gezeigt und wieder entfernt (#2992) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0433: an explanation is written in the editor and shown after the answer; cleared, it leaves the lesson`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `disables Save with the explanation error on an over-long value`<br>`frontend/src/components/create-lesson/ExtensionExerciseEditor.test.tsx` :: `round-trips the explanation through Save alongside the payload` |
| TC-0434 | Eine Multiple-Choice- oder Wortkachel-Übung wird zum Freitext und behält ihre Antwort; Abbrechen nimmt es zurück (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `converts word_tiles to free_text, carrying the sentence into accept`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `offers no type control for a non-convertible source` |
| TC-0435 | Eine Diktat- oder Bildbeschreibungs-Übung lässt sich in Freitext umwandeln, und Abbrechen stellt sie wieder her (#2511) | `frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `swaps the ext editor for the core free_text editor with the answer carried`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `commits the converted free_text exercise on Save`<br>`frontend/src/components/create-lesson/ExerciseGenerator.test.tsx` :: `Cancel after converting restores the original dictation exercise`<br>`frontend/src/components/create-lesson/ExtensionSteps.test.tsx` :: `does NOT offer the -> free_text conversion in the ext-only flow (EXP-050 #2511)`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `lifts the accepted answers from ext_payload and drops the image` |
| TC-0436 | Eine Fehlerkorrektur oder ein Lückentext wird zum Freitext; nur bei mehreren Lücken wird vorher gefragt (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.convert-announce.test.tsx` :: `converts a single-blank cloze silently (key preserved, no confirm)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `offers no switch for a select-all-that-apply cloze` |
| TC-0437 | Ein Freitext wird zu Multiple Choice oder zum Lückentext; was fehlt, sperrt das Speichern, bis es ergänzt ist (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `seeds wrong options from the free_text distractors`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `is a valid starter cloze and preserves the element key` |
| TC-0438 | Ein benotetes Quiz wird zum Leseverständnis und zurück (#2511) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0434, TC-0436, TC-0437, TC-0438: an exercise changes its type and keeps its answer; losing answers needs a yes`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `reading-comprehension -> graded-quiz: drops passage, weights each question (valid)`<br>`frontend/src/lib/exercises/authoring/exercise-convert.test.ts` :: `MOVES the key when an MC question has several correct options` |
| TC-0439 | Nach einer Umwandlung füllt die KI nur das leere Feld und nur mit brauchbarem Text; ohne Schlüssel erklärt sich der Knopf und fragt niemanden (#2511) | `e2e/dexie/exercise-suggestions.spec.ts` :: `TC-0439: the AI fills only what is missing, and only what is usable`<br>`e2e/dexie/exercise-suggestions.spec.ts` :: `TC-0439: without a key the button explains itself and asks nobody at ${width} px` |
| TC-0440 | Ein Wort einer Karte bekommt eine grammatische Rolle, genau wie geschrieben, einmal, aus sieben Rollen (#3072, #3087) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0440: a word of a card gets its role, exactly as written and only once` |
| TC-0441 | „Rollen vorschlagen“ erkennt Artikel und Präpositionen, meldet sich bei keinem Treffer und weist auf Prüfbedarf hin (#3072) | `frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `fills the list with the closed-class matches of the front`<br>`frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `says so instead of writing when nothing is recognised`<br>`frontend/src/components/create-lesson/fields/TokenRoleField.test.tsx` :: `warns that suggestions are guesses once rows exist` |
| TC-0926 | Der Übungseditor lässt genau das durch, was die Lektion annimmt (#3387) | `e2e/dexie/exercise-editor.spec.ts` :: `TC-0926: the editor lets through exactly what the lesson accepts`<br>`frontend/src/lib/content/lesson/edit/exercise-draft-check.test.ts` :: `accepts a from_cards matching without pairs whose cards exist` |
| TC-0928 | Eine Übung genügt zum Speichern einer Lektion; Teilen nennt, was noch fehlt, und öffnet den Teilen-Dialog (#3389, #3660) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-0928: one exercise is enough to save; sharing names what it still needs`<br>`e2e/dexie/create-lesson-types.spec.ts` :: `TC-0928: with enough exercises and answers the lesson can be shared at once`<br>`frontend/src/components/create-lesson/ReviewStep.test.tsx` :: `shows no share rows in edit mode` |
| TC-1017 | Eine neue Lektion mit vergebenem Titel bekommt ein eigenes Set, das andere bleibt, wie es war (#4023) | `e2e/dexie/create-lesson-types.spec.ts` :: `TC-1017: a lesson with a title that is taken gets its own set and leaves the other alone` |

### Karten-Bild-Upload (#1763 / #1764) [E2E: `card-image-upload.spec.ts`] (TS-0055)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0442 | Eine Karte nimmt ein Bild an, zeigt eine kleine Vorschau und gibt es wieder her (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `upload -> 64x64 preview -> Remove restores the upload button` |
| TC-0443 | Ein anderer Dateityp wird mit einer Meldung am Feld abgelehnt (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `unsupported file type shows an inline role=alert error, no crash` |
| TC-0444 | Ein großes Bild wird auf 512 Pixel und 150 KiB verkleinert, ein kaputtes abgelehnt (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `TC-0444: a large picture is scaled down, and a broken one is refused` |
| TC-0445 | Unter "Erweitert" lässt sich der Bildpfad einer Karte weiterhin von Hand eintragen (#1763) | `e2e/dexie/card-image-upload.spec.ts` :: `Advanced asset-path toggle reveals the manual path field`<br>`frontend/src/components/create-lesson/fields/CardImageField.test.tsx` :: `exposes an advanced manual-path fallback that emits the typed path` |
| TC-0446 | Ein hochgeladenes Kartenbild übersteht Export und Import (#1764) | `e2e/dexie/card-image-upload.spec.ts` :: `TC-0446: an uploaded picture survives export and import` |

### Lesson-Player UX (v2.3.0) (TS-0056)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0448 | Der Pause-Knopf sitzt in der festen Fußleiste und pausiert die Lektion (#1644, #1642) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, pause glyph: it pauses instead of leaving silently`<br>`frontend/src/components/lesson/chrome/LessonFooterNav.test.tsx` :: `orders the footer Previous -> Pause -> action for a sensible focus flow`<br>`frontend/src/components/lesson/chrome/LessonFooterNav.test.tsx` :: `practice footer stays sticky-bottom and pads with the safe-area utility` |
| TC-0449 | Eine nach zwei Theorieschritten neu geladene Lektion öffnet am selben Schritt (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, reload: the position survives` |
| TC-0450 | Der Pause-Knopf fragt auch vor der ersten Übung nach, und die pausierte Lektion steht auf dem Dashboard (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `theory steps only, pause glyph: it pauses instead of leaving silently`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `Start over in the resume dialog asks before it resets (#3361)`<br>`frontend/src/components/lesson/dialogs/LessonExitDialog.test.tsx` :: `renders three actions when open` |
| TC-0451 | Wer eine Lektion über Menü, Logo oder Zurück-Knopf verlässt, macht später am selben Schritt weiter (#3075) | `e2e/dexie/lesson-pause-position.spec.ts` :: `in-app navigation pauses at the last step and the dashboard resumes there`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `a menu entry pauses at the current step (wide layout)`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `the browser back button pauses at the current step`<br>`e2e/dexie/lesson-pause-position.spec.ts` :: `a menu entry pauses at the current step (narrow layout)` |
| TC-0452 | Mit „Automatisch weiter“ geht es nach einer richtigen Antwort weiter, und „Zurück“ bleibt auf dem Schritt (#1921) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0452: with automatic advance a right answer moves on, and going back stays` |
| TC-0453 | Die Lektion zeigt keine Beschreibung über ihren Schritten (#1635) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0919, TC-0453: a learner without a profile is offered one, and a lesson does not show its description` |
| TC-0454 | Die Lektions-Zusammenfassung zeigt genau einen Favoriten-Knopf (#1649) | `e2e/dexie/lesson-summary-favorite.spec.ts` :: `summary renders exactly one favorite button` |
| TC-0455 | Der Link "Zum Inhalt springen" wird beim ersten Tabben sichtbar und lesbar (#1727) | `e2e/dexie/skip-link-visible.spec.ts` :: `focused link is on-screen, compact, and its label color differs from the background` |
| TC-0917 | Ein Wechsel in eine andere App und zurück pausiert die Lektion nicht (#3361) | `e2e/dexie/lesson-pause-position.spec.ts` :: `an app switch mid-lesson flushes but does not pause: no resume dialog (#3361)` |
| TC-0918 | "Neu starten" fragt vor dem Zurücksetzen nach und beginnt erst dann wieder bei Schritt 1 (#3361) | `e2e/dexie/lesson-pause-position.spec.ts` :: `Start over in the resume dialog asks before it resets (#3361)` |
| TC-0919 | Ohne Lernprofil bietet die Lektion an, eines anzulegen; mit Profil fehlt der Hinweis (#3364) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0919, TC-0453: a learner without a profile is offered one, and a lesson does not show its description` |
| TC-0930 | Eine auf einem früheren Schritt verlassene Lektion öffnet wieder dort (#3365) | `e2e/dexie/lesson-player.spec.ts` :: `TC-0930: a lesson left on an earlier step opens on that step again` |

### Ungültige Lektion: freundliche Fehlermeldung (#1808 / #1824) (TS-0057)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0457 | Eine Lektion, deren Karten-Kennungen Umlaute tragen, lädt, im Browser wie auf dem Server (#1808) | `frontend/src/lib/content/validation/lesson-schema-validator.test.ts` :: `accepts unicode-lowercase card ids and tags (#1808)`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_unicode_slugs.py` :: `test_lesson_with_umlaut_cards_validates` |
| TC-0458 | Eine kaputte Lektion zeigt ohne Entwicklermodus eine freundliche Meldung statt des rohen Fehlers (#1824) | `frontend/src/components/lesson/steps/LessonStatusView.test.tsx` :: `hides the raw error and shows a friendly message outside Dev Mode` |
| TC-0459 | Mit Entwicklermodus zeigt eine kaputte Lektion zusätzlich den technischen Fehlertext (#1824) | `frontend/src/components/lesson/steps/LessonStatusView.test.tsx` :: `appends the raw error in Dev Mode` |

### Diagnose-Sonde: Settings-Schalter + Protokoll (#2782) (TS-0058)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0460 | Die Tipp-Sonde geht sofort an und aus, ohne Neuladen | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0461 | Das kopierte Protokoll enthält die Tipps, und die Zahl der Ereignisse steigt | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0462 | Das Protokoll übersteht ein Neuladen und lässt sich leeren | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0463 | „?vvdiag=1“ in der Adresse schaltet dieselbe Sonde ein | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |
| TC-0464 | Bei ausgeblendeter Leiste zeichnet die Sonde weiter auf | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0460 to TC-0464: the probe is switched in the settings and by the address, and its log outlives a reload` |

### KI-Prüfung: Vorschläge übernehmen (AIV-07, #3060) (TS-0059)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0465 | Der Bericht der KI-Prüfung bietet bei einem eigenen Set an, die Vorschläge zu übernehmen | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0466 | Die Vorschläge stehen in einer Tabelle, alle angehakt; darunter steht, wie viele Hinweise Handarbeit bleiben | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0467 | Nur angehakte Felder ändern sich; die Angaben zum Set und der Fortschritt bleiben | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0468 | Rückgängig stellt die alten Werte wieder her | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0469 | Nach der Übernahme ist der alte Bericht weg, und eine neue Prüfung zeigt erst die Kosten | `e2e/dexie/ai-check-suggestions.spec.ts` :: `TC-0465 to TC-0469: only the ticked suggestions are taken over, and one click undoes them` |
| TC-0470 | Bei einem fremden Set ist „Vorschläge übernehmen“ deaktiviert und der Tooltip nennt den Grund (#3060) | `frontend/src/components/content/quality/AiValidationDialog.test.tsx` :: `keeps the button disabled with the own-set reason on a foreign set` |

### Einstellungen > Plugins: Installierte Plugins (#3055) (TS-0060)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0474 | Im Browser-Modus zeigt die Plugin-Karte den Desktop-Hinweis und fragt nichts ab (#3055) | `frontend/src/components/settings/integrations/PluginLifecycleSection.test.tsx` :: `Dexie mode: keeps the card visible with the desktop-only notice and makes no request` |

### Diagnose-Sonde: Fehltipp-Markierung + Aktionen (#3043) (TS-0061)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0475 | Die Leiste hat einen Knopf, um einen Fehltipp zu markieren | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |
| TC-0476 | „Daneben!“ markiert den letzten Tipp im Bericht, ohne selbst als Tipp zu zählen (#3043) | `frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `the mis-tap button marks the last tap without counting as a tap (#3043)`<br>`frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `logs the click target and flags a mismatch against the pointerdown target (#3043)`<br>`frontend/src/components/dev/ViewportDiagnostic.test.tsx` :: `a tap on the panel itself is not recorded (never pollutes the measurement)` |
| TC-0477 | Ein Tipp auf eine Antwort und einer in ein Feld stehen mit ihrem Ziel im Protokoll | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |
| TC-0478 | Ein Tipp im Protokoll nennt, was unter dem Finger lag und wo Kopf- und Fußzeile standen | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0475, TC-0477, TC-0478: a tap in a lesson is logged with its target and the chrome around it` |

### Sticky-Knopf für die Mess-Leiste (#2799) (TS-0062)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0479 | Der schwebende Knopf erscheint sofort unten links | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0480 | Der schwebende Knopf und der Schalter in den Einstellungen blenden dieselbe Leiste ein und aus | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0481 | Der schwebende Knopf springt sofort in die gewählte Ecke | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0482 | Tipps auf den schwebenden Knopf werden nicht aufgezeichnet | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0483 | Der schwebende Knopf steht über der unteren Tab-Leiste | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0484 | Ist die Tipp-Sonde aus, verschwindet auch der Umschaltknopf der Mess-Leiste (#2799) | `frontend/src/components/dev/VvPanelToggleFab.test.tsx` :: `renders nothing while the probe is off, even with the fab pref on`<br>`frontend/src/hooks/settings/useViewportDiagnostic.test.ts` :: `setter flips subscribed consumers immediately (no reload)` |

### Menüposition mobil: untere Tab-Leiste als Option (#2786) (TS-0063)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0485 | Ohne Umstellung gibt es unten keine Leiste | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0486 | Die untere Tab-Leiste erscheint sofort und verdeckt keinen Inhalt | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0487 | Das Menü oben funktioniert neben der unteren Tab-Leiste weiter | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |
| TC-0488 | Die untere Leiste ist in Lektionen, auf der Startseite, im Onboarding und im Assessment verborgen (#2786) | `frontend/src/components/nav/BottomTabBar.test.tsx` :: `is hidden during an active lesson`<br>`frontend/src/components/nav/BottomTabBar.test.tsx` :: `is hidden on the pre-onboarding funnel` |
| TC-0489 | Zurück auf „Oben“ ist die Leiste weg, auch nach dem Neuladen | `e2e/dexie/tap-probe-settings.spec.ts` :: `TC-0479 to TC-0483, TC-0485 to TC-0487, TC-0489: the floating button and the bottom tab bar` |

## Inhalte und Dashboard

### Kopfzeile am Telefon: Menü-Knopf und Logo bleiben bei vielen Abzeichen (#3123) (TS-0064)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0490 | Menü-Knopf und Logo behalten am Telefon neben allen Abzeichen ihre Breite | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width`<br>`e2e/dexie/nav-header-fit.spec.ts` :: `menu button and logo keep their size beside the badges` |
| TC-0491 | Am Telefon zeigen die Abzeichen nur die Zahl und nennen ihre Bedeutung weiterhin | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width`<br>`e2e/dexie/nav-header-fit.spec.ts` :: `badges show only the count on the phone, the full label stays accessible` |
| TC-0492 | Kein Abzeichen wird abgeschnitten, und die Seite scrollt nicht seitlich | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |
| TC-0493 | Ab 1280 px ist die Kopfzeile einzeilig; ab 1536 px zeigen die Abzeichen ihr Wort | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |
| TC-0924 | Zwischen 769 und 1279 px ersetzt der Menü-Knopf die Links | `e2e/dexie/nav-header-badges.spec.ts` :: `TC-0490 to TC-0493, TC-0924: the header keeps menu, logo and badges whole at every width` |

### Schrittwechsel am Telefon: Anker oben, Fusszeile unten (#3126) (TS-0065)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0496 | Ein langer Schritt nach einem kurzen beginnt oben, und sein Text lässt sich bis zum Ende scrollen | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0496: a long step after a short one starts at the top and scrolls` |
| TC-0497 | Mit „Bewegung reduzieren“ beginnt ein Schritt sofort oben, ohne sichtbares Scrollen | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0497: with reduced motion each step starts at the top at once` |

### Einstellungen > Daten: Aufräum-Karten (#2955) (TS-0066)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0499 | Die Karte zur Lektionsgröße steht unter dem Offline-Cache, die zu pausierten Lektionen über den nicht verbundenen Inhalten oder der Gefahrenzone (#2955) | `frontend/src/pages/system/Settings.test.tsx` :: `hosts max lesson size after the cache and paused retention before orphaned data (#2955)` |
| TC-0500 | Der Tab „Lernen“ endet mit der Gamification und enthält die beiden Karten nicht mehr (#2955) | `frontend/src/pages/system/Settings.test.tsx` :: `hosts max lesson size after the cache and paused retention before orphaned data (#2955)`<br>`frontend/src/pages/system/Settings.test.tsx` :: `orders the Learning-tab sections causally (profile first, gamification last) (#1459)` |
| TC-0501 | „Schritte pro Teil“ und die Frist für pausierte Lektionen behalten ihren Wert nach dem Neuladen | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0501, TC-0502: the lesson size and the time for paused lessons keep their value` |
| TC-0502 | Dasselbe im Browser-Modus | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0501, TC-0502: the lesson size and the time for paused lessons keep their value` |
| TC-0916 | Nach der gewählten Frist fehlt eine pausierte Lektion auf der Dashboard-Karte, setzt aber an ihrem Schritt mit ihren Antworten fort (#3360) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0916: an old paused lesson leaves the dashboard card but resumes with its answers` |

### Position + Navigation im Set (#2793) (TS-0067)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0503 | Eine Lektion eines Sets zeigt ihre Nummer und die Zahl der Lektionen (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |
| TC-0504 | Der Pfeil nach links öffnet die vorige Lektion des Sets, der Pfeil nach rechts die nächste (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |
| TC-0505 | In der ersten Lektion fehlt der Pfeil zurück, in der letzten der Pfeil vor, und die Positionsanzeige bleibt (#2793) | `frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `omits the backward link on the first lesson, keeps the readout`<br>`frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `omits the forward link on the last lesson`<br>`frontend/src/lib/lesson/set-position.test.ts` :: `reports index, total and both neighbours on the %s lesson` |
| TC-0506 | Nach dem Sprung zeigt die Anzeige die neue Position (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list` |

### Auswertung am Set-Ende (#2792) (TS-0069)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0511 | Die Karte nach der letzten Lektion bietet „Auswertung ansehen“ zuerst und „Set ansehen“ daneben an (Abschnitt der nächsten Schritte eingeschaltet) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0512 | Die Auswertung zeigt die vier Kennzahlen, die Fehler nach Lektion und Aufgabentyp und jede Schwachstelle mit der falschen Antwort | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0513 | Die Set-Auswertung zählt nur Elemente mit ungeklärtem Fehler als offen (#3166) | `frontend/src/lib/statistics/set-review.test.ts` :: `counts an element as open only while it has an error and is not mastered`<br>`frontend/src/lib/statistics/set-review.test.ts` :: `closes an open element once the SRS marks it mastered`<br>`frontend/src/components/progress/ReviewReport.test.tsx` :: `renders Still open from the aggregate's elementsOpen instead of re-deriving it (#3166)` |
| TC-0514 | „Fehler trainieren“ führt in die Wiederholung des Sets, „Zurück zum Set“ auf seine Seite | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |
| TC-0516 | Die Zahlen der Auswertung kommen im Browser-Modus aus der lokalen Datenbank | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0511, TC-0512, TC-0514, TC-0516: the last lesson leads to the review of the set, which counts the mistakes and leads on` |

### Lernpfad-Set: „Alles wiederholen" setzt die Ergebnisse zurück (#3170) (TS-0070)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0517 | „Alles wiederholen“ erscheint bei einem Set mit Ergebnissen, bei einem nie begonnenen nicht (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0518 | Die Rückfrage nennt das Set, die Zahl der Lektionen, was zurückgesetzt wird, was bleibt und den bisherigen Schnitt (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0519 | „Abbrechen“ oder Escape beim Zurücksetzen eines Sets lässt Sterne und Fortschritt unverändert (#3171) | `frontend/src/components/learning-path/SetDetail.reset.test.tsx` :: `opens the confirmation with the set's current average and does nothing on cancel`<br>`frontend/src/shared/feedback/ConfirmDialog.test.tsx` :: `cancels on Escape and on backdrop click` |
| TC-0520 | Das Zurücksetzen meldet Erfolg, öffnet Lektion 1 und lässt das Set ohne Fortschritt und offene Fehler zurück (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0521 | Ein als abgeschlossen oder zurückgestellt markiertes Set ist nach dem Zurücksetzen wieder aktiv; „Weitermachen“ führt es nach der ersten Antwort als begonnen (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes`<br>`frontend/src/lib/learning-path/reset-set-results.test.ts` :: `reactivates a set stored as %s, like the restart-set flow` |
| TC-0522 | XP und Abzeichen sind nach dem Zurücksetzen unverändert (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes` |
| TC-0523 | Das Zurücksetzen schreibt in beide Speicher: in die Browser-Datenbank und über die Server-Schnittstelle (#3170) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0517, TC-0518, TC-0520, TC-0521, TC-0522, TC-0523: resetting a finished set starts it again and keeps XP, badges and mistakes`<br>`frontend/src/lib/learning-path/reset-set-results.test.ts` :: `deletes exactly the set's rows via learning-data/delete and starts a run via set-runs, nothing else` |

### Set-Seite: Lektionsliste + Fortschritt (#2793 Stufen 2-3) (TS-0071)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0524 | Die Set-Seite listet alle Lektionen mit ihrer Nummer (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0525 | Die Liste nennt, wie viele Lektionen abgeschlossen sind (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0526 | Abgeschlossene Lektionen tragen ein Häkchen und ihre Punktzahl, die erste unfertige „Hier weitermachen“ (#2935) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on`<br>`frontend/src/pages/content/SetDeepLink.test.tsx` :: `marks a completed lesson row with a done indicator` |
| TC-0527 | Ein Klick auf eine beliebige Zeile öffnet genau diese Lektion, auch eine fertige (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0528 | Der Set-Name in der Kopfzeile einer laufenden Lektion führt auf die Liste (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0503, TC-0504, TC-0506, TC-0528: the arrows step through the set, the position follows, the set name leads to the list`<br>`frontend/src/components/lesson/chrome/LessonHeader.test.tsx` :: `links the set title to the set's lesson list when a route is given (#2793)` |
| TC-0529 | Ohne Lernfortschritt erscheint die Liste ohne Markierungen fertiger Lektionen (#2793) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0524 to TC-0527, TC-0529: the set page lists every lesson and marks what is done and where to go on` |
| TC-0530 | Lernen starten öffnet die erste noch nicht abgeschlossene Lektion (#2935) | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `resumes at the first unfinished lesson instead of restarting at lesson 1` |
| TC-0531 | Sind alle Lektionen abgeschlossen, öffnet Lernen starten wieder Lektion 1 | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `falls back to lesson 1 on Start once every lesson is completed` |

### Zusammenfassung: Alle Antworten mit Frage (#2807) (TS-0072)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0532 | In „Alle Antworten ansehen“ lässt sich jede Zeile mit Inhalt auf- und zuklappen, Titel und Punktzahl bleiben sichtbar (#2807) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0533 | Die Frage steht über den Antworten, auch bei einer teilrichtigen Zeile (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a partially correct row without a text answer still reveals question + solution (#2807)`<br>`e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0534 | Eine Auswahlaufgabe zeigt ihre Frage und die richtige Antwort (#2807) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a partially correct row without a text answer still reveals question + solution (#2807)` |
| TC-0535 | Bei falschen Textantworten zeigt die Übersicht den farbigen Wortvergleich und die eigene Antwort im Klartext (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `shows a token diff for a wrong text answer`<br>`frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a row is expandable and reveals the question plus both answers (#2807)`<br>`frontend/src/components/exercises/feedback/DiffHighlight.test.tsx` :: `renders a replace token with user-strike, arrow, and expected` |
| TC-0536 | Eine vollständig richtige Zeile zeigt ihre Frage, aber keinen Fehlervergleich (#2807) | `frontend/src/components/lesson/summary/LessonAnswersDetail.test.tsx` :: `a fully correct row still shows its question - the section promises ALL answers (#2807)` |

### Zusammenfassung: Ausführliche Auswertung auf Knopfdruck (#3031) (TS-0073)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0537 | Die Zusammenfassung bietet den Knopf „Ausführliche Auswertung“ an (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0538 | Ein in den Einstellungen abgeschalteter Abschnitt fehlt in der Zusammenfassung und erscheint in der ausführlichen Auswertung (#3031) | `frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `unchecking a section persists it without changing the order`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows a section the learner switched off in Settings` |
| TC-0539 | In der ausführlichen Auswertung ist „Alle Antworten ansehen“ schon aufgeklappt (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `opens the collapsed answers overview` |
| TC-0540 | Die ausführliche Auswertung zeigt alle Fehlererklärungen, auch wenn ihr Schalter aus ist und es mehr als fünf sind (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows the mistake explanations even with their own toggle off`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `lifts the 5-entry cap on the mistake explanations` |
| TC-0541 | Ein zweiter Klick stellt die kompakte Auswertung wieder her, der abgeschaltete Abschnitt ist wieder weg (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `returns to the compact view on a second click` |
| TC-0542 | Die ausführliche Auswertung ändert die gespeicherten Abschnitte in den Einstellungen nicht (#3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `leaves the stored section preference untouched`<br>`frontend/src/components/settings/controls/lesson/SummarySectionsControl.test.tsx` :: `reflects a stored reordered + disabled config on mount` |
| TC-0543 | Die Korrektur-Runde bleibt in der ausführlichen Auswertung zugeklappt (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `keeps the correction round collapsed - it is a drill, not a report` |
| TC-0544 | Beim Umschalten bleibt der Knopf an seiner Stelle (#3031) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |

### Zusammenfassung: ausführliche Auswertung wie am Set-Ende (#3124) (TS-0074)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0545 | Die ausführliche Auswertung beginnt direkt unter dem Knopf mit „Auswertung“ und dem Lektionstitel (#3124) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `opens the set-style review of this lesson first in the detailed view` |
| TC-0546 | Die Auswertung der Lektion zeigt vier Kennzahlen, die Fehler nach Aufgabentyp und die Schwachstellen, aber keine Aufteilung nach Lektion (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0547 | Nach dem ersten Durchlauf mit 3 Fehlern bei 12 Elementen zeigt die Lektion 75 % gemeistert und 3 offen (#3166) | `frontend/src/lib/statistics/lesson-review.test.ts` :: `derives open and mastered from this lesson's errors, not the SRS flag alone (#3166)`<br>`frontend/src/lib/statistics/set-review.test.ts` :: `closes an open element once the SRS marks it mastered`<br>`frontend/src/components/progress/ReviewReport.test.tsx` :: `renders the four key figures, the type breakdown and the weak spots under the prefix` |
| TC-0548 | Die Zahlen der Lektion stimmen mit denen der Set-Auswertung überein (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0549 | „Fehler trainieren“ in der Auswertung führt in die Wiederholungs-Sitzung des Sets (#3124, #3499) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `links into the set's practice session for a learner with a profile` |
| TC-0550 | Nach einer Lektion ohne Fehler ist „Fehler trainieren“ mit Begründung ausgegraut; mit einem offenen Fehler ist es aktiv (#4332) | `e2e/dexie/practice-action.spec.ts` :: `#4332 - nothing to practise after a run without a mistake at ${width} px`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `keeps the practice link for a mistake still open from an earlier run` |
| TC-0551 | „Kompakte Auswertung“ blendet die Auswertung der Lektion wieder aus (#3124, #3031) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `disappears again with the compact view`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `returns to the compact view on a second click`<br>`frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `lifts the 5-entry cap on the mistake explanations` |
| TC-0552 | Der Tooltip des Knopfs nennt Kennzahlen, Aufgabentypen und Schwachstellen (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |

### Zusammenfassung: kompakte Voreinstellung, ein Bildschirm (#3124) (TS-0075)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0553 | Eine frische Installation zeigt Ergebnis, XP und die Weiter-Knöpfe, sonst nichts (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back`<br>`frontend/src/components/lesson/summary/LessonSummary.sections.test.tsx` :: `compact default (#3124) — renders result + XP and nothing else configurable` |
| TC-0555 | Die ausführliche Auswertung zeigt alle abgeschalteten Abschnitte, die kompakte nimmt sie wieder weg (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0532, TC-0534, TC-0537, TC-0543, TC-0544, TC-0546, TC-0548, TC-0552, TC-0553, TC-0555: compact by default, everything in the detailed evaluation and back` |
| TC-0556 | Die Einstellungen führen neun Abschnitte, nur Ergebnis und XP sind angehakt; ein angehakter bleibt in der kompakten Fassung (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0556, TC-0558: a section switched on in Settings stays in the compact view` |
| TC-0557 | Eine früher gespeicherte Auswahl der Abschnitte bleibt, die Fehlererklärung kommt über der Korrekturrunde dazu | `frontend/src/lib/learning/summarySectionsPref.test.ts` :: `sanitize: a pre-#3124 full config gains the mistake review directly above the correction round, ON`<br>`frontend/src/components/lesson/summary/LessonSummary.explanations-position.test.tsx` :: `a pre-#3124 stored config keeps the review directly above the reordered correction round` |
| TC-0558 | Sind die Erklärungen in der Wiederholung aus, erscheint „Warum du diese verpasst hast“ nur in der ausführlichen Auswertung (#3124) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0556, TC-0558: a section switched on in Settings stays in the compact view` |
| TC-0931 | „Fehler korrigieren“ öffnet die Runde bei der ersten Übung, zählt den Rest und verschwindet, wenn alles korrigiert ist (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0931: the button corrects the mistakes from the compact view and counts what is left`<br>`frontend/src/components/lesson/summary/LessonSummary.fix-mistakes.test.tsx` :: `shows neither when the run had no mistakes` |
| TC-0932 | Nach der Runde und nach „Alle Übungen erneut“ nennt eine Übersicht korrigierte und offene Fehler; eine Blitzrunde zeigt nur die Punktzahl (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0932, TC-0933: the record after the round and the marks in the detailed evaluation tell corrected from open`<br>`frontend/src/pages/lesson/ErrorReplayLesson.correction-summary.test.tsx` :: `keeps the score-only recap without a first pass (a flash round)`<br>`backend/tests/test_element_errors_service.py` :: `test_wrong_then_correct_starts_streak_at_1` |
| TC-0933 | Die ausführliche Auswertung markiert jeden Fehler als korrigiert oder noch offen, die kompakte keinen (#3575) | `e2e/dexie/lesson-summary-views.spec.ts` :: `TC-0932, TC-0933: the record after the round and the marks in the detailed evaluation tell corrected from open`<br>`frontend/src/components/lesson/summary/LessonSummary.correction-summary.test.tsx` :: `marks nothing in the compact view`<br>`backend/tests/test_element_errors_service.py` :: `test_wrong_then_correct_starts_streak_at_1` |

### Fehlerbericht: Umgebung und Aktionsverlauf nur auf Wunsch (#3804) (TS-0136)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0979 | Der Fehlerbericht beginnt mit fester Fehlermeldung, Umgebung und Aktionsverlauf sind nicht angehakt (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked`<br>`frontend/src/utils/notify.integration.test.tsx` :: `calling notify.error invokes toast.error with an element whose button dispatches the custom event` |
| TC-0980 | Ohne Häkchen enthalten weder Vorschau noch GitHub-Formular Umgebung oder Aktionsverlauf (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked` |
| TC-0981 | Den Aktionsverlauf anzusehen nimmt ihn nicht in den Fehlerbericht auf (#3804) | `frontend/src/components/error/ErrorReportDialog.test.tsx` :: `viewing the recorded history does not include it in the report` |
| TC-0982 | Angehakte Umgebung und angehakter Aktionsverlauf stehen in Vorschau und GitHub-Formular (#3804) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0979, TC-0980, TC-0982: the error report holds surroundings and actions only when ticked` |
| TC-0983 | Die JSON-Datei des Fehlerberichts enthält Ereignisse nur, wenn der Aktionsverlauf angekreuzt ist (#3804) | `frontend/src/components/error/ErrorReportDialog.test.tsx` :: `the JSON download carries the action history only once it is ticked` |

### Ergebnis als Bild teilen (#2813) (TS-0077)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0562 | „Nur Bild teilen“ gibt dem Teilen-Menü das Bild, keinen Text und keinen Link (#2813) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0562: the share sheet gets the picture, no text and no link` |
| TC-0565 | Ohne Teilen-Menü wird das Bild gespeichert, und die App meldet „Bild gespeichert“ (#2813) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0565: without a share sheet the picture is saved and the app says so` |

### Neuer Tab „Diagnose & Support" vereint Fehlerbericht + Sonde (#2789) (TS-0078)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0567 | „Diagnose & Support“ steht zwischen „Hilfe“ und „Über“ (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0568 | Der Tab beginnt mit dem Fehlerbericht; Entwicklermodus und Tipp-Messung folgen (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0569 | „Über“ zeigt Version, Strang und Links, ohne den Fehlerbericht (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0570 | „Allgemein“ zeigt die Menüposition, ohne Entwicklermodus und Diagnose (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |
| TC-0571 | Der Link mit `?tab=diagnostics` öffnet den Tab sofort (#2789) | `e2e/dexie/share-steps-diagnostics.spec.ts` :: `TC-0567, TC-0568, TC-0569, TC-0570, TC-0571: diagnostics and support have one tab of their own` |

### Discover + Registry (seit v2.2.0) (TS-0079)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0572 | Die Ausgangssprache ist in Entdecken sichtbar wählbar, und „Alle Sprachen“ bleibt nach dem Neuladen (#1699, #1701) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0572: the source language is a visible choice, and the choice of all languages stays after a reload` |
| TC-0573 | Als verborgen markierte Test-Sets erscheinen unter Entdecken und Meine Inhalte nur im Entwicklermodus und tragen dort das Schild „Test“ (#1702, #1706, #4419) | `e2e/dexie/hidden-test-sets.spec.ts` :: `a hidden set is listed with a badge only in Developer Mode`<br>`frontend/src/pages/content/Discover.test.tsx` :: `lists a hidden set with the test badge only in Developer Mode, %s view (#4419)`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `filters a set the manifest marks visibility: hidden out of My Content (#1707)`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `lists a hidden set while Developer Mode is on, without a reload (#4419)` |
| TC-0574 | Der Link zum Teilen eines Sets öffnet direkt dessen Seite (#1572) | `frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the short link for a set the registry lists (#3819)`<br>`frontend/src/lib/content/placement/share-link.test.ts` :: `appends an optional set slug (#1572)`<br>`frontend/src/pages/content/AddRepo.test.tsx` :: `repo already connected + set → navigates straight to the set, no dialog`<br>`e2e/dexie/set-short-link.spec.ts` :: `shows the set, adds its repo and opens the first lesson` |
| TC-0575 | Ein empfohlenes Inhalts-Repository lässt sich mit einem Klick hinzufügen (#1511) | `e2e/dexie/recommended-repos.spec.ts` :: `discover, one-click add, rate, browse badge` |
| TC-0576 | Die Sets eines eigenen Repositorys ohne Suchindex stehen in Entdecken, mit einem Filter nach Quelle (#2562) | `e2e/dexie/own-source-discover.spec.ts` :: `TC-0576: the sets of an own repository without search-index.json are in Discover, with a filter by source` |
| TC-0577 | Teilen als Repository hält beim ersten Klick bei Mängeln an und exportiert beim zweiten (#2376) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0577, TC-0914: findings stop the first export and carry rule, place and reason; hints stand beside them` |
| TC-0578 | Beim Teilen als Repository werden Lektionsdateien nummeriert, damit sie in Quellreihenfolge stehen, und der Erfolgs-Screen meldet das (#2376) | `frontend/src/components/content/share/ShareAsRepoButton.test.tsx` :: `pushes a clean set with ordering prefixes and says so` |
| TC-0914 | Ein Mangel aus der Engine nennt Regel, Stelle und Grund; ein Hinweis steht gelb daneben und hält den Export nie an (#3222) | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0577, TC-0914: findings stop the first export and carry rule, place and reason; hints stand beside them`<br>`frontend/src/components/content/share/ShareAsRepoButton.test.tsx` :: `exports a set that only has hints at once and names them (#3222)` |
| TC-1005 | Der Kurzlink eines Sets aus einem noch nicht hinzugefügten Repository zeigt das Set, fügt das Repository hinzu und öffnet die erste Lektion (#3819) | `e2e/dexie/set-short-link.spec.ts` :: `TC-1005: shows the set, adds its repo and opens the first lesson` |
| TC-1006 | Ein nicht auflösbarer Set-Link meldet „Set nicht gefunden" und nennt nur offline die fehlende Verbindung (#3819) | `frontend/src/pages/content/SetDeepLink.test.tsx` :: `shows not-found for a registry miss (%s), with the offline hint only offline`<br>`frontend/src/lib/content/repos/shared-link/registry-set-lookup.test.ts` :: `reports unreachable when the repo list itself cannot be read offline`<br>`e2e/dexie/set-short-link.spec.ts` :: `an id no repo carries ends in the not-found state` |
| TC-1007 | Beim Teilen entsteht der kurze Link, wenn der Empfänger ihn öffnen kann, sonst der Link zum Repository (#3819) | `frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the short link for a set the registry lists (#3819)`<br>`frontend/src/components/content/share/SetShareButton.test.tsx` :: `opens the QR modal with the add-repo link for a set outside the registry`<br>`frontend/src/lib/content/placement/resolve-set-share-link.test.ts` :: `falls back to the add-repo link when %s` |
| TC-1008 | Ein früher geteilter Link öffnet weiterhin den Dialog mit dem richtigen Repository (#3819) | `frontend/src/pages/content/AddRepo.test.tsx` :: `reads %s` |

### Discover Stufe 1: Facetten, Marken, Leerzustand (EXP-048, #2320-#2324) (TS-0080)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0579 | Der Filter für die Zielsprache zeigt nur passende Sprachen mit Anzahl und filtert die Liste (#2322) | `frontend/src/pages/content/Discover.test.tsx` :: `filters by the always-visible target-language facet with counts`<br>`frontend/src/pages/content/Discover.test.tsx` :: `target options are scoped to the active source language and count-sorted` |
| TC-0580 | Maschinell erstellte Sets tragen ein Abzeichen, handgeschriebene nicht (#2321) | `frontend/src/pages/content/Discover.test.tsx` :: `surfaces review_status at the END of the chain: badge on a generated card + the Durchsicht facet`<br>`frontend/src/pages/content/Discover.test.tsx` :: `hides the Durchsicht facet when every set is authored (no dead options)`<br>`frontend/src/shared/media/SetDiscoveryCard.test.tsx` :: `shows a neutral review badge for a generated set` |
| TC-0581 | Einen Filter „KI-geprüft“ gibt es nicht, das Abzeichen am Set bleibt (#2321) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0582 | Jeder Filter steht als Marke über der Liste, und ihr X hebt genau diesen Filter auf (#2323) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0583 | Die Fachgebiete tragen übersetzte Namen (#2320) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0583: the subjects have names in the language of the app` |
| TC-0584 | Ohne Treffer bietet Entdecken berechnete Auswege und das Zurücksetzen aller Filter an (#2324) | `frontend/src/pages/content/Discover.test.tsx` :: `offers a computed relaxation hint that clears just the blocking facet`<br>`frontend/src/pages/content/Discover.test.tsx` :: `resets every added filter from the empty state, keeping the source language` |
| TC-0585 | Eine leere Bibliothek verweist auf eigene Quelle hinzufügen und Lektion erstellen (#2324) | `frontend/src/pages/content/Discover.test.tsx` :: `points to adding a source / creating a lesson when the library is empty` |
| TC-0586 | Am Telefon bleiben die Marken in einer Zeile zum Wischen | `e2e/dexie/discover-filters.spec.ts` :: `TC-0586, TC-0615: on a phone the marks stay in one line to swipe, and the folded pairs cost one line` |

### Discover Stufe 2: Einstiege, Quellen-Facette, Sprachnamen-Suche (EXP-048, #2329-#2331) (TS-0081)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0588 | „Ich möchte“ ist immer sichtbar und nennt die Anzahl zu jedem seiner drei Einstiege (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0589 | Der erste Besuch beginnt mit „Sprache lernen“: Zielsprache und Niveau, kein Bereich (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0590 | „Fachgebiet“ zeigt nur den Filter für den Bereich, und die Wahl ist nach dem Neuladen noch da (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0588, TC-0589, TC-0590: the three entries name their counts and show the filters that fit` |
| TC-0591 | „Alles“ zeigt beide Arten, und ein anderer Einstieg hebt die Filter auf, die er verbirgt (#2331) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0591: another entry drops the filters it hides` |
| TC-0592 | Bei zwei Quellen gibt es einen Filter für die Quelle mit Anzahl (#2330) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0581, TC-0582, TC-0592: each filter shows as a mark whose X drops exactly this one` |
| TC-0593 | In der englischen App findet „Spanish“ die Sets mit deutschem Titel (#2329) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0593: the search knows the languages by the names of the app's language` |

### Discover Stufe 3: schubweises Rendern (EXP-048, #2333) (TS-0082)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0596 | Entdecken lädt 24 Treffer auf einmal und zeigt immer die volle Anzahl (#2333) | `frontend/src/pages/content/Discover.test.tsx` :: `renders results in batches of 24, extended by Show more, count stays full` |
| TC-0597 | Weitere Sets kommen nur über den Knopf, nach dem letzten Schub ist er weg (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |
| TC-0598 | Ein anderer Filter, eine andere Suche oder Sortierung beginnt wieder beim ersten Schub (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |
| TC-0599 | Die Schübe gelten für Karten und Liste (#2333) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0597, TC-0598, TC-0599: more sets come by the button only, and each change starts at the first batch` |

### Discover Stufe 3: Tippfehler-Toleranz + Rangfolge in der Suche (EXP-048, #2336) (TS-0083)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0601 | Die Suche findet ein Set auch bei einem Tippfehler im Suchwort | `frontend/src/lib/content/repos/discover-index.test.ts` :: `matches a query token with one typo via bounded edit distance`<br>`frontend/src/pages/content/Discover.test.tsx` :: `filters down to a single set on a matching query` |
| TC-0602 | Zwei Tippfehler in einem Wort finden nichts (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |
| TC-0603 | Bei einem Wort mit drei Buchstaben findet ein Tippfehler nichts (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |
| TC-0604 | Bei mehreren Suchwörtern muss jedes Wort zum Set passen | `frontend/src/lib/content/repos/discover-index.test.ts` :: `still requires EVERY query token to match (precision kept)` |
| TC-0605 | Genaue Treffer stehen vor Treffern mit Tippfehler (#2336) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0602, TC-0603, TC-0605: one typing mistake at most, none in short words, and exact hits come first` |

### Discover Stufe 3: Sprachpaar-Auswahl (alternativer Einstieg, aufklappbar) (EXP-048, #2337, #2359) (TS-0084)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0607 | Ein zugeklappter Knopf bietet die Sprachpaare an und nennt ihre Zahl (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0608 | Aufgeklappt stehen die Paare mit Anzahl unter ihrer Ausgangssprache, das größte zuerst (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0609 | Ein Paar stellt beide Sprachen und den Einstieg „Sprache lernen“ ein (#2337) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0610 | Der eingeklappte Knopf nennt das gewählte Sprachpaar, und die Wahl ist in der Liste markiert (#2359) | `frontend/src/components/content/DiscoverPairMatrix.test.tsx` :: `summarizes the active pair on the collapsed trigger when it is present`<br>`frontend/src/pages/content/Discover.storage-modes.test.tsx` :: `offers the language-pair matrix and presets both axes on selection, in this mode (EXP-048 #2337)` |
| TC-0611 | Auch ein Paar mit anderer Ausgangssprache geht, und diese lässt sich danach ändern (#2337) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0607, TC-0608, TC-0609, TC-0611: the language pairs fold out by source language and set both languages` |
| TC-0612 | Im Einstieg "Fachgebiet" erscheint keine Auswahl für Sprachpaare (#2337) | `frontend/src/components/content/DiscoverPairMatrix.test.tsx` :: `renders nothing in the knowledge entry` |
| TC-0613 | Jede Sprache trägt Flagge und Namen, in den Paaren und in beiden Menüs (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0613, TC-0614: the languages carry flag and name, and the keys open the pairs and reach them` |
| TC-0614 | Tab, Enter und Leertaste erreichen, öffnen und schließen die Paare (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0613, TC-0614: the languages carry flag and name, and the keys open the pairs and reach them` |
| TC-0615 | Am Telefon kosten die zugeklappten Paare eine Zeile, aufgeklappt weniger als den halben Bildschirm (#2359) | `e2e/dexie/discover-filters.spec.ts` :: `TC-0586, TC-0615: on a phone the marks stay in one line to swipe, and the folded pairs cost one line` |

### Set-Status bleibt erhalten (aktiv/zurückgestellt/abgeschlossen, beide Modi) (TS-0085)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0617 | Ein zurückgestelltes Set ist nach dem Besuch einer anderen Seite weiter zurückgestellt (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0618 | Dasselbe über das Menü und über die Zurück-Taste des Browsers (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0619 | Aktiv, zurückgestellt, abgeschlossen und wieder aktiv: jeder Status übersteht das Verlassen der Seite (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |
| TC-0620 | Der Status ist nach dem Schließen und neuen Öffnen der App noch da (#2038) | `e2e/dexie/set-status-reset.spec.ts` :: `TC-0617, TC-0618, TC-0619, TC-0620: a set keeps its status over the menu, the back button and a new start of the app` |

### Weitermachen-Vorschlag: Rangfolge und sichtbarer Set-Abschluss (#2123, #3020) (TS-0086)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0622 | Ein Set, dessen Lektionen alle beendet sind, egal in welcher Reihenfolge, trägt „Set abgeschlossen“ mit Häkchen und Sternen (#3020, #4461) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0622, TC-0623: a finished set says so and leads back to the last lesson played`<br>`e2e/dexie/continue-learning.spec.ts` :: `TC-0622: a set is finished only when every lesson is, in any order (#4461)` |
| TC-0623 | Die Zeile eines abgeschlossenen Sets führt in die zuletzt gespielte Lektion zurück (#3020) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0622, TC-0623: a finished set says so and leads back to the last lesson played` |
| TC-0624 | Ein angefangenes Set steht im Bereich „Weitermachen“ über einem abgeschlossenen (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `keeps a still-open set above the finished tag` |
| TC-0625 | Von mehreren abgeschlossenen Sets erscheint nur das zuletzt abgeschlossene | `frontend/src/lib/content/browse/continue-learning.test.ts` :: `tags at most the most recently finished set, never an archive (#3020)`<br>`frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `tags a completed set with no due reviews as finished` |
| TC-0626 | Gibt es nichts fortzusetzen, zeigt „Weitermachen“ einen Leerzustand mit Link zu den eigenen Inhalten (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `shows a friendly empty state when showWhenEmpty=true` |
| TC-0627 | Ein abgeschlossenes Set mit fälligen Wiederholungen führt vom Dashboard in die Wiederholung (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `surfaces a completed set with due reviews as a review row to /review`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `keeps a completed set as a 'review' suggestion when reviews are due` |
| TC-0628 | Ein zurückgestelltes Set ohne fällige Karten erscheint nicht unter „Weitermachen“ (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `drops a deferred set with no due reviews` |
| TC-0629 | Ein angefangenes Set wird auf dem Dashboard zum Fortsetzen vorgeschlagen (#2123, #3020) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `shows a resume row linking to the in-progress lesson` |
| TC-0630 | Fällige Wiederholungen stehen vor angefangenen Sets, das abgeschlossene Set steht zuletzt | `frontend/src/lib/content/browse/continue-learning.test.ts` :: `ranks due-review sets before started sets`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `never lets a completed set lead over a still-open one`<br>`frontend/src/lib/content/browse/continue-learning.test.ts` :: `within a tier, sorts newest-touched first` |

### Weitermachen: jede Zeile per X ausblendbar (#3023) (TS-0087)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0631 | Jede Art von Zeile hat ein X: Fortsetzen, nächste Lektion, fällige Wiederholung und abgeschlossenes Set (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0631: the rows to resume, for the next lesson and for a finished set have an X`<br>`e2e/dexie/continue-learning.spec.ts` :: `TC-0631: a row for due reviews has an X too` |
| TC-0632 | Das X entfernt die Zeile sofort und sagt, dass sie wiederkommt (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0633 | Die Zeile bleibt nach dem Neuladen weg (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0634 | Das Ausblenden ändert weder das Set noch den Fortschritt noch die Wiederholungskarten (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0635 | Eine ausgeblendete Zeile kommt zurück, sobald in dem Set wieder gelernt wird (#3023) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `brings a dismissed row back when the set is touched again (#3023)`<br>`frontend/src/lib/content/browse/prefs/continue-dismissed-store.test.ts` :: `shows the row again after newer activity on the set` |
| TC-0636 | Sind alle Zeilen ausgeblendet, bietet der Block einen Einstieg an (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0632, TC-0633, TC-0634, TC-0636: the X hides the row, says it comes back, and touches nothing else` |
| TC-0637 | Eine ausgeblendete Zeile bleibt nach Export, Löschen aller Daten und Import ausgeblendet (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0637: a hidden row stays hidden after export, deletion and import` |
| TC-0638 | Am Telefon ist das X 44 px breit und hoch, und ein Tippen an seinem Rand öffnet die Zeile nicht (#3023) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0638: the X is 44 px wide and high and does not open the row` |

### Weitermachen: Schrittzähler nennt den Wiedereinstieg (#3076) (TS-0088)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0639 | Eine Lektion mit acht Schritten bei Schritt 4 über das Menü verlassen (#3076) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0639, TC-0641: the row names the step of eight at which the lesson goes on` |
| TC-0640 | Die Zeile zum Fortsetzen nennt den Schritt, bei dem es weitergeht, nicht die Zahl gelöster Übungen (#3076) | `frontend/src/components/dashboard/ContinueLearning.test.tsx` :: `names the step the resume lands on, not the number of graded exercises` |
| TC-0641 | „Fortsetzen“ landet auf dem Schritt, den die Zeile nennt (#3076) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0639, TC-0641: the row names the step of eight at which the lesson goes on` |

### Lektion abschließen ohne Knopf (#3792) (TS-0135)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0973 | Die Zusammenfassung schließt die Lektion ohne eigenen Knopf ab und zeigt den Haken neben der Überschrift (#3792) | `frontend/src/components/lesson/summary/LessonSummary.markComplete.test.tsx` :: `learner present: neither a completion button nor the hint`<br>`e2e/manual-automation/session2-learning-flow.spec.ts` :: `result screen: copy + save, XP gain, and header badge update` |
| TC-0974 | Eine gespielte Lektion ist nach "Nächste Lektion" in der Set-Ansicht als erledigt markiert (#3792) | `e2e/dexie/lesson-complete-on-summary.spec.ts` :: `going on with Next lesson leaves the finished lesson completed, with XP and in the set view` |
| TC-0975 | Die XP auf dem Dashboard steigen um die in der Zusammenfassung gezeigten XP (#3792) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0975: the XP on the dashboard rise by the XP the summary shows` |
| TC-0976 | Wer die Zusammenfassung über das Logo verlässt, hat die Lektion abgeschlossen; sie steht weder zum Fortsetzen noch als pausiert da (#3792) | `e2e/dexie/continue-learning.spec.ts` :: `TC-0976: leaving the summary over the logo leaves the lesson completed, not paused` |
| TC-0977 | Eine schon abgeschlossene Lektion gibt beim erneuten Öffnen keine zweiten XP (#3792) | `e2e/dexie/lesson-complete-on-summary.spec.ts` :: `a revisited, already completed lesson is not completed a second time` |
| TC-0978 | Ohne Lernprofil sagt die Zusammenfassung, dass nichts gespeichert wird (#3792) | `frontend/src/components/lesson/summary/LessonSummary.markComplete.test.tsx` :: `anonymous run: the reason hint is visible and there is no completion button` |

### Update-Schutz: kein stiller Fortschrittsverlust beim Set-Update (#2128) (TS-0089)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0643 | Fehler in einem Set bleiben als Wiederholungskarten erhalten, wenn sich eine Antwort des Sets ändert (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once` |
| TC-0644 | Ein Update, das Fortschritt kostet, fragt vorher und nennt die Zahl der Karten und Lektionen (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing`<br>`frontend/src/application/content/download-set.test.ts` :: `holds a version that drops a lesson with progress, until the yes` |
| TC-0645 | „Aktuelle Version behalten“ ändert nichts, und das Update bleibt angeboten (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing` |
| TC-0646 | Trotzdem aktualisieren wendet das zurückgehaltene Update an (#2128) | `frontend/src/pages/content/held-set-download.test.tsx` :: `downloads and carries the progress over on 'Update anyway'`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `confirmUpdate applies the held update and clears the guard` |
| TC-0647 | Ein harmloses Update läuft ohne Nachfrage durch (#2128) | `frontend/src/application/content/download-set.test.ts` :: `downloads at once %s`<br>`frontend/src/lib/content/update/assess-set-update.test.ts` :: `does NOT flag a harmless (superset) update`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `a safe update (null impact) downloads straight away` |
| TC-0648 | Der tägliche Abgleich im Hintergrund wendet kein Update an, das Fortschritt kostet (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0648, TC-0655: the daily background sync holds the set and carries nothing over`<br>`frontend/src/lib/content/repos/content-repos.test.ts` :: `#2128 — holds (does NOT download) a set whose update would orphan progress; safe sets still apply` |
| TC-0649 | Die Rückfrage passt auf ein Telefon und geht per Fingertipp (#2128) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0649, TC-0658: the question fits the screen and works by touch` |
| TC-0650 | Die Rückfrage zeigt alte und neue Antwort und bietet an, den Fortschritt zu übernehmen, mit gesetztem Haken (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0644, TC-0645, TC-0650: a breaking update asks first, and keeping the old version changes nothing` |
| TC-0651 | Mit Haken wandern Fehler und Serie zur korrigierten Antwort, und eine Meldung nennt die Zahl (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key` |
| TC-0652 | Ohne Haken läuft das Update, und nichts wird übernommen (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0652: without the tick the update runs and carries nothing over`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `confirmUpdate WITHOUT carry-over re-keys nothing (#2308)` |
| TC-0653 | Nicht sicher zuordenbare Karten werden beim Update gezählt und nicht übertragen | `frontend/src/lib/content/update/remap-plan.test.ts` :: `a reorder is uncertain, never mapped (the 135c4442 event)`<br>`frontend/src/lib/content/update/remap-plan.test.ts` :: `a length change with a genuinely lost key is uncertain, not mapped`<br>`frontend/src/components/content/UpdateGuardPlanPanel.test.tsx` :: `names the count it refuses to assign`<br>`frontend/src/hooks/content/useContentSetActions.update-guard.test.ts` :: `carry-over with an empty certain list touches nothing (#2308)` |
| TC-0654 | Eine umbenannte Übung zählt mit, zeigt keinen internen Namen und behält ihre Wiederholungskarte | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0654: a renamed exercise counts, stays out of the readable list and keeps its card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_exercise_ids_moves_every_row_of_the_exercise` |
| TC-0655 | Der tägliche Abgleich im Hintergrund übernimmt nichts (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0648, TC-0655: the daily background sync holds the set and carries nothing over` |
| TC-0656 | Ein erneutes Update überträgt nichts ein zweites Mal (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0643, TC-0651, TC-0656: the learned state moves to the corrected answer, once`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_is_idempotent` |
| TC-0658 | Auf dem Telefon bleibt die Liste der Antworten in der Rückfrage, und der Haken lässt sich antippen (#2308) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0649, TC-0658: the question fits the screen and works by touch` |
| TC-0659 | Die Rückfrage vor einem Set-Update erscheint in der Sprache der App (#2160) | `frontend/src/data/i18n/update-guard-parity.test.ts` :: `${lang} does not fall back to the English text` |
| TC-0660 | Eine Lücke, die erstmals eine eigene Kennung bekommt, behält ihre Wiederholungskarte, auch mit korrigierter Antwort | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0660: a blank that gets its first own id (${name}) keeps its card` |

### Ausmusterung: archivierter Fortschritt bei retired_ids (#2188) (TS-0090)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0661 | Ein Update mit ausgemusterten Übungen zeigt einen Hinweis mit ihrer Zahl (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question` |
| TC-0662 | Ein Update, das nur Übungen ausmustert, läuft ohne Rückfrage (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`frontend/src/lib/content/update/update-impact.test.ts` :: `a retired identity is archived-class, not breaking` |
| TC-0663 | Ausgemusterte Übungen verschwinden aus der Wiederholung und aus der Zahl der fälligen Elemente (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`backend/tests/test_element_errors_router.py` :: `test_archived_rows_leave_the_review_queue` |
| TC-0664 | Ein zweites Update zeigt keinen Hinweis und archiviert nichts erneut (#2188) | `e2e/dexie/set-update-progress.spec.ts` :: `TC-0661 to TC-0664: retired exercises are archived with one notice and without a question`<br>`backend/tests/test_element_errors_router.py` :: `test_archive_retired_is_idempotent` |
| TC-0665 | Der Hinweis auf vom Autor entfernte Aufgaben erscheint in der Sprache der App (#2188) | `frontend/src/data/i18n/update-guard-parity.test.ts` :: `${lang} does not fall back to the English text` |

### Set, das seine Quelle nicht mehr anbietet (#4148) (TS-0146)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1044 | Ein einziger Hinweis nennt Sets, die ihre Quelle nicht mehr anbietet (#4148) | `frontend/src/hooks/content/useContentSetsData.test.tsx` :: `tells the learner once about a set its source no longer offers`<br>`frontend/src/lib/content/browse/lifecycle/retired-set-notice.test.ts` :: `counts the sets when there are several`<br>`frontend/src/storage/content/content-loader-retired.test.ts` :: `marks a cached set its answered source no longer lists as retired`<br>`backend/tests/test_content_loader_routes.py` :: `test_list_sets_flags_a_downloaded_set_its_source_dropped` |
| TC-1045 | Ein Set, das seine Quelle entfernt hat, bleibt in der Liste, ist spielbar und behält Fortschritt und Wiederholungskarten (#4148) | `e2e/dexie/set-withdrawn.spec.ts` :: `TC-1045, TC-1048: a withdrawn set stays playable with its progress, and a backup brings it back`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_service.py` :: `test_a_cached_set_its_answered_source_no_longer_lists_is_retired` |
| TC-1046 | Der Hinweis auf ein entferntes Set erscheint nach Neuladen und Aktualisieren nicht erneut (#4148) | `frontend/src/hooks/content/useContentSetsData.test.tsx` :: `tells the learner once about a set its source no longer offers`<br>`frontend/src/storage/content/retired-sets-noticed.test.ts` :: `keeps what was recorded, and earlier records with it`<br>`frontend/src/lib/content/browse/lifecycle/retired-set-notice.test.ts` :: `leaves out a retired set the learner was told about` |
| TC-1047 | Ohne Netz oder bei nicht erreichbarer Quelle gilt kein Set als entfernt (#4148) | `frontend/src/storage/content/content-loader-retired.test.ts` :: `retires nothing while the source %s`<br>`plugins/adaptive-learner-plugin-content-loader/tests/test_service.py` :: `test_a_source_that_did_not_answer_retires_nothing`<br>`frontend/src/hooks/content/useContentSetsData.test.tsx` :: `says nothing when no set is retired` |
| TC-1048 | Eine Sicherung bringt ein solches Set mit Lektionen und Fortschritt zurück, ohne zweiten Hinweis (#4148) | `e2e/dexie/set-withdrawn.spec.ts` :: `TC-1045, TC-1048: a withdrawn set stays playable with its progress, and a backup brings it back`<br>`frontend/src/lib/backup/references/contentReferences.test.ts` :: `a retired set (its source answers without listing it)` |
| TC-1049 | Der Hinweis auf ein solches Set erscheint in der Sprache der App (#4148) | `frontend/src/data/i18n/retired-sets-parity.test.ts` :: `%s: both notices are translated and name the set` |

### Wiederherstellung: Wiederholungsfortschritt nach ja/ko/zh-Korrektur (#2161) (TS-0091)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0667 | Der Hinweis auf korrigierte Lektionen erscheint nur, wenn alte Wiederholungskarten da sind (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card` |
| TC-0668 | Der Hinweis nennt je Set die Zahl der betroffenen Karten und bietet eine Sicherung an (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back` |
| TC-0669 | „Sicherung erstellen“ im Hinweis speichert die gleiche Art Datei wie die Einstellungen und nennt ihren Namen (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back` |
| TC-0670 | Das Neu-Verknüpfen sagt, wie viele Karten es übernommen hat, und der Hinweis für das Set ist weg (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_rewrites_orphaned_key`<br>`e2e/dexie/recovery-notice.spec.ts` :: `an item missed again after the correction keeps its new card, the old one is archived (#4424)` |
| TC-0671 | Eine zweite Wiederherstellung ändert nichts mehr und der Hinweis bleibt weg | `frontend/src/lib/content/recovery/jkz-recovery-service.test.ts` :: `restore is a no-op when nothing is applicable (idempotent flow)`<br>`frontend/src/lib/content/recovery/jkz-recovery.test.ts` :: `ignores rows already on the NEW key (nothing to do) and unrelated rows`<br>`frontend/src/components/recovery/RecoveryNotice.test.tsx` :: `renders nothing when no recoverable state is detected` |
| TC-0672 | Karten, die zu keiner Aufgabe mehr passen, werden mit ihrer Zahl genannt und bleiben unverändert (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0672, TC-1076: cards the lesson no longer has are counted and left alone` |
| TC-0673 | „Set neu beginnen“ fragt erst nach und entfernt Fortschritt und Karten nur dieses Sets (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0673: starting a set fresh asks first and touches only that set` |
| TC-0674 | Nach dem Neu-Verknüpfen behält jede Karte ihren eigenen Verlauf, und keine ist doppelt da (#2161) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0667, TC-0668, TC-0670, TC-0674: the notice counts the old cards per set, and relinking keeps every card`<br>`backend/tests/test_element_errors_router.py` :: `test_remap_skips_when_target_exists_no_double_map` |
| TC-0675 | Eine Sicherung von vor dem Verknüpfen bringt die alten Karten und den Hinweis zurück, und sie lassen sich erneut verknüpfen (#4424) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0669, TC-0675: a backup from before brings the old cards and the notice back`<br>`e2e/dexie/recovery-notice.spec.ts` :: `an item missed again after the correction keeps its new card, the old one is archived (#4424)` |
| TC-0677 | Hinweis und Ergebnis der Wiederherstellung erscheinen in der Sprache der App (#2161) | `frontend/src/data/i18n/recovery-parity.test.ts` :: `${lang} does not fall back to the English text`<br>`frontend/src/components/recovery/RecoveryNotice.test.tsx` :: `names in the %s app the set %s as %s (#4348)` |
| TC-1076 | „Verstanden“ hält den Hinweis fern, bis weitere Karten betroffen sind (#4365) | `e2e/dexie/recovery-notice.spec.ts` :: `TC-0672, TC-1076: cards the lesson no longer has are counted and left alone` |

### Download-Sichtbarkeit (Dexie-Modus, #1709 / #1719 / #1731) (TS-0093)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0686 | Ein gelöschtes Set kommt nach dem Aktualisieren nicht zurück (#1719) | `e2e/dexie/content-delete-refresh.spec.ts` :: `download, delete, refresh: the set stays gone; control set stays` |
| TC-0687 | Ein Set aus einer nicht verbundenen Quelle bleibt nach dem Herunterladen unter „Meine Inhalte“ (#1731) | `e2e/dexie/set-short-link.spec.ts` :: `TC-0687: a set downloaded without adding its repo stays in My content (#1731)`<br>`frontend/src/storage/content/content-loader-dexie.test.ts` :: `surfaces a cached set whose source is not configured (#1731)` |
| TC-0688 | Buchempfehlungen kommen nur aus den Repositorys des gemeinsamen Verzeichnisses (#1717) | `frontend/src/lib/content/media/book-recommendations.test.ts` :: `never requests books.yaml from the official repo root (removed in content#149)`<br>`frontend/src/lib/content/media/book-recommendations.test.ts` :: `requests books.yaml ONLY from registry entries flagged books: true, at the pinned ref` |

### Einzelne Lektion löschen (#2064) (TS-0094)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0690 | „Lektionen verwalten“ zeigt jede Lektion eines eigenen Sets mit Abspielen und Löschen (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0691 | Vor dem Löschen einer Lektion nennt eine Rückfrage die Lektion und warnt, dass es endgültig ist (#2064) | `frontend/src/components/content/lessons/DeleteLessonFromSetModal.test.tsx` :: `names the lesson + honest copy + a focused confirm button (a11y)`<br>`frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `keeps identities intact: the delete target still carries the row's filename` |
| TC-0692 | Die Rückfrage vor dem Löschen nennt die echte Zahl der Wiederholungskarten dieser Lektion (#2064) | `frontend/src/components/content/lessons/DeleteLessonFromSetModal.test.tsx` :: `shows the real review-card count when a plan is provided`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opening the dialog plans only the target lesson's data` |
| TC-0693 | Löschen ohne Häkchen entfernt die Lektion, senkt die Zahl der Lektionen und lässt die anderen und allen Fortschritt stehen (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0694 | Beim Löschen einer Lektion mit Fortschritt bleiben die anderen Lektionen unberührt (#2064) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the lesson's progress + cards`<br>`frontend/src/storage/lessons/orphan-data-dexie.test.ts` :: `deletes only the target lesson's cards, keeping sibling lessons`<br>`backend/tests/test_learning_data_delete.py` :: `test_lesson_cards_delete_only_the_target_lesson` |
| TC-0695 | Die übrigen Lektionen behalten Titel und Reihenfolge, und ein gespeicherter Link öffnet sie weiterhin (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0696 | Ist nur noch eine Lektion übrig, entfernt das Löschen das ganze Set (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0696: a set with one lesson left is deleted as a whole`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `deletes the whole set when the last lesson is removed` |
| TC-0697 | Die Rückfrage geht mit der Tastatur: Der Löschen-Knopf ist ausgewählt, Escape und Abbrechen schließen sie (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |
| TC-0698 | Eine Lektion löschen geht mit und ohne Server (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back`<br>`backend/tests/test_content_loader_routes.py` :: `test_saving_a_user_set_without_two_lessons_removes_only_those`<br>`backend/tests/test_learning_data_delete.py` :: `test_lesson_cards_delete_only_the_target_lesson` |
| TC-0699 | Eine vorher gemachte Sicherung bringt die gelöschte Lektion zurück (#2064) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0690, TC-0693, TC-0695, TC-0697, TC-0699: one lesson goes, the others and all progress stay, a backup brings it back` |

### Mehrere Lektionen auf einmal löschen (#2065) (TS-0095)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0701 | „Lektionen auswählen“ zeigt je Zeile ein Kontrollkästchen und blendet die übrigen Knöpfe der Zeile aus (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0702 | „Alle auswählen“ setzt alle Häkchen, ein zweiter Druck hebt sie auf, und die Zahl stimmt (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0703 | Der Knopf zum Löschen mehrerer Lektionen ist deaktiviert, solange nichts ausgewählt ist (#2065) | `frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `the delete button is disabled while nothing is selected` |
| TC-0704 | Beim Löschen mehrerer Lektionen nennt eine einzige Rückfrage die Anzahl und rät zu einem Backup (#2065) | `frontend/src/components/content/lessons/BulkDeleteLessonsModal.test.tsx` :: `names the count, shows the backup hint, and focuses the confirm button (a11y)`<br>`frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `requests the bulk delete with exactly the checked filenames` |
| TC-0705 | Die Rückfrage nennt die Zahl der Wiederholungskarten über alle ausgewählten Lektionen (#2065) | `frontend/src/components/content/lessons/BulkDeleteLessonsModal.test.tsx` :: `shows the aggregated review-card count when a plan is provided`<br>`frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opening the dialog aggregates the selected lessons' data into one plan` |
| TC-0706 | Ohne Häkchen gehen genau die ausgewählten Lektionen in einem Schritt; die anderen und aller Fortschritt bleiben (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0707 | Die übrigen Lektionen behalten die selbst gewählte Reihenfolge, und Links auf sie gehen weiterhin (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0708 | Beim Löschen mehrerer Lektionen mit Fortschritt bleiben die übrigen unberührt (#2065) | `frontend/src/hooks/content/useContentSetActions.delete-cleanup.test.ts` :: `opt-in deletes exactly the aggregated progress + cards in ONE call`<br>`frontend/src/storage/lessons/orphan-data-dexie.test.ts` :: `deletes SEVERAL lessons' progress + cards in one atomic call, keeping a non-selected sibling`<br>`backend/tests/test_learning_data_delete.py` :: `test_bulk_lesson_cards_delete_several_lessons_atomically` |
| TC-0709 | Sind alle Lektionen ausgewählt, sagt die Rückfrage, dass das ganze Set gelöscht wird, und danach ist es weg (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0709: ticking every lesson says first that the whole set goes` |
| TC-0710 | Die Rückfrage geht mit der Tastatur, und jedes Kontrollkästchen hat einen Namen (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0711 | Mehrere Lektionen löschen geht mit und ohne Server (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order`<br>`backend/tests/test_content_loader_routes.py` :: `test_saving_a_user_set_without_two_lessons_removes_only_those`<br>`backend/tests/test_learning_data_delete.py` :: `test_bulk_lesson_cards_delete_several_lessons_atomically` |
| TC-0712 | Eine vorher gemachte Sicherung bringt die gelöschten Lektionen zurück (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0701, TC-0702, TC-0706, TC-0707, TC-0710, TC-0712: the ticked lessons go in one step, the rest keeps its order` |
| TC-0713 | Auf dem Telefon gehen Auswahl und Rückfrage per Fingertipp, und nichts ragt über den Rand (#2065) | `e2e/dexie/delete-lessons.spec.ts` :: `TC-0713: select mode and the question work with a finger, nothing overflows` |

### Content-Repo trennen vs. Fortschritt löschen (#1651 / #1652) (TS-0096)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0714 | Beim Entfernen eines Repositorys steht dabei, dass der Fortschritt erhalten bleibt (#1651) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `names the non-destructive default: progress kept + restored on reconnect (#1651)` |
| TC-0715 | Mit dem Häkchen zum Löschen nennt die Warnung echte Zahlen (#1445) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `opting in shows the real counts + irreversibility and confirms true`<br>`frontend/src/lib/content/browse/lifecycle/orphan-cleanup.test.ts` :: `removes exactly the repo's lessons + its now-orphaned cards` |
| TC-0716 | Eine Quelle trennen und wieder verbinden bringt den Fortschritt zurück (#1651) | `e2e/dexie/source-disconnect-progress.spec.ts` :: `TC-0716: only disconnecting keeps the progress` |
| TC-0717 | Trennen mit Häkchen löscht den Fortschritt, auch nach dem erneuten Verbinden (#1652) | `e2e/dexie/source-disconnect-progress.spec.ts` :: `TC-0717: disconnecting with the tick deletes it` |
| TC-0718 | Das Häkchen zum Löschen erscheint nur bei vorhandenem Fortschritt (#1445) | `frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `opting in shows the real counts + irreversibility and confirms true`<br>`frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `hides the delete choice when there is no progress to delete`<br>`frontend/src/components/settings/integrations/RemoveRepoDialog.test.tsx` :: `hides the delete choice when the store cannot delete locally (API mode)` |

### Empfohlene Repositories: Buttons pro Zeile (#2558) (TS-0097)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0719 | Beim Hinzufügen einer Empfehlung wird nur deren Knopf gesperrt (#2558) | `frontend/src/components/settings/integrations/ContentRepoSettingsSection.test.tsx` :: `keeps other recommended-repo buttons enabled while one is being added (#2558)` |
| TC-0720 | Während eine empfohlene Quelle hinzugefügt wird, zeigt ihre eigene Zeile den Fortschritt (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress`<br>`frontend/src/components/settings/integrations/ContentRepoSettingsSection.test.tsx` :: `shows a progress indicator scoped to the recommended repo being added (#2558)` |
| TC-0721 | Zwei empfohlene Quellen lassen sich gleichzeitig hinzufügen (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress` |
| TC-0722 | Eine hinzugefügte Quelle verschwindet aus der Liste, und die übrigen Zeilen bleiben, wie sie waren (#2558) | `e2e/dexie/recommended-repos-parallel.spec.ts` :: `TC-0720, TC-0721, TC-0722: two repositories are added side by side, each with its own progress` |

### Social Sharing (visuell + nativ) (TS-0098)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0723 | Nach der Lektion steht der Teilen-Knopf in der ausführlichen Auswertung (#3124) | `frontend/src/components/lesson/summary/LessonSummary.detailed.test.tsx` :: `shows the sections the compact default holds back (#3124)`<br>`frontend/src/components/share/ShareResultButton.test.tsx` :: `shows the great-score CTA label` |
| TC-0725 | Am Desktop wird das Ergebnis in die Zwischenablage kopiert, mit Meldung | `e2e/dexie/export-and-error-report.spec.ts` :: `TC-0725: on the desktop the result is copied as text` |

### Tabelle importieren (#4251) (TS-0147)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1070 | Eine Tabelle mit zu wenigen Zeilen wird abgelehnt, unvollständige Zeilen fallen weg und werden genannt, doppelte Vorderseiten werden zusammengefasst (#4251) | `e2e/dexie/import-table.spec.ts` :: `TC-1070: too few rows are refused, incomplete ones left out, repeated ones merged` |
| TC-1071 | Eine lange Tabelle wird zu mehreren Lektionen in Tabellenreihenfolge, ein zweiter Import zu einem zweiten Set (#4251) | `e2e/dexie/import-table.spec.ts` :: `TC-1071: a long table becomes lessons in table order, a second import a second set` |

### Statistik: Behalten bei fälliger Wiederholung (#4255) (TS-0149)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1059 | Bevor etwas fällig war, nennt die Statistik keinen Anteil, auch nicht nach sofortigem zweiten Durchgang (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1059: nothing is measured before a review was due, also after a second run at once` |
| TC-1060 | Fällige Antworten in der Wiederholungssitzung werden gemessen; eine mit Tipp zählt als fällig, aber nicht als behalten (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1060, TC-1061: the review session measures the share, and a backup brings back the same numbers`<br>`e2e/dexie/retention.spec.ts` :: `TC-1059, TC-1060: counts the due answers of a lesson played again four days later` |
| TC-1061 | Die Rate je Lernstunde zählt die Zeit der Wiederholung, und ein Backup bringt dieselben drei Zahlen in einen leeren Browser (#4255) | `e2e/dexie/retention-review.spec.ts` :: `TC-1060, TC-1061: the review session measures the share, and a backup brings back the same numbers`<br>`backend/tests/test_retention_log.py` :: `test_log_and_review_time_survive_a_backup_into_a_fresh_install` |

### Übungseditor: Vorschau und Lückentext mit Wortbank (#4141, #4278, #3927) (TS-0150)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1064 | Die Vorschau steht neben dem Übungseditor, folgt der Eingabe und speichert nichts (#4141, #4278) | `e2e/dexie/exercise-preview.spec.ts` :: `TC-1064: side by side, follows the draft, answers without a record` |
| TC-1068 | Ein Lückentext mit Wortbank entsteht im Assistenten und wird gespielt, auch in Telefonbreite; falsche Antworten werden geprüft und überstehen den Wechsel der Antwortart (#3927) | `e2e/dexie/cloze-answer-mode.spec.ts` :: `TC-1068: a word bank made in the wizard is played with tiles at ${width} px (#3927)`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `refuses a word-bank word that is both wrong and accepted`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `lets a word bank do without wrong answers, picking an option not`<br>`frontend/src/components/create-lesson/ExerciseEditor.test.tsx` :: `keeps the wrong answers when the author switches back and forth` |

### Anki-Stapel importieren (#4253) (TS-0156)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1083 | Eine Datei in Ankis aktuellem Format wird abgelehnt, mit dem Hinweis, den Stapel mit „Unterstütze ältere Anki-Versionen“ zu exportieren (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1083, TC-1085: the current format is refused with how to export, and a deck without its media loses the picture`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `answers the current format with how to export the deck instead`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `the current format, although it holds a collection.anki2` |
| TC-1084 | Eine Datei, die kein Stapelpaket ist oder deren Stapel sich nicht lesen lässt, wird abgelehnt (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1084: a file that is no deck package is refused`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says when the file is no deck package`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says when the deck inside the package cannot be read`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a ZIP without a collection`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a collection that is no database` |
| TC-1085 | Ein Bild, das im Paket fehlt, wird gezählt, und der Stapel lässt sich trotzdem importieren (#4253) | `e2e/dexie/import-anki.spec.ts` :: `TC-1083, TC-1085: the current format is refused with how to export, and a deck without its media loses the picture`<br>`frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `counts a picture that cannot be taken over and imports without it`<br>`frontend/src/lib/anki/anki-cards.test.ts` :: `names the picture a card uses and reports it while it is missing`<br>`frontend/src/lib/anki/deck-images.test.ts` :: `leaves out a picture the package does not hold` |
| TC-1086 | Ein Stapel über 50 MB wird abgelehnt, ohne dass die Datei gelesen wird (#4253) | `frontend/src/components/content/lessons/card-import/ImportAnkiModal.test.tsx` :: `says how large a deck may be, without reading a larger one`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a file over the limit without reading it`<br>`frontend/src/lib/anki/apkg-reader.test.ts` :: `a collection that unpacks to more than the limit` |
| TC-1087 | Ein aus Anki importiertes Set bleibt eines und bleibt für die Community gesperrt: als Kopie, in einem zusammengeführten Set, nach einer KI-Korrektur und nach erzeugten Übungen (#4253) | `frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `keeps the copy of an Anki deck an Anki deck (#4253)`<br>`frontend/src/lib/content/lesson/edit/edit-session.test.ts` :: `passes the origin %s on to the save`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `keeps a NEW combined set an Anki deck when one source is one`<br>`frontend/src/lib/content/lesson/combine-lessons.test.ts` :: `keeps %s an Anki deck when lessons are appended`<br>`frontend/src/lib/content/lesson/delete/delete-lesson.test.ts` :: `keeps the origin %s`<br>`frontend/src/lib/content/validation/ai-fix.test.ts` :: `keeps the origin %s`<br>`frontend/src/lib/ai/generation/set-batch-deps.test.ts` :: `keeps the origin %s`<br>`frontend/src/components/content/lessons/UserSetActions.test.tsx` :: `stays visible but disabled, with the reason, for a set imported from Anki`<br>`frontend/src/hooks/content/useContentSharing.share-check-error.test.ts` :: `does not open the share check for it`<br>`frontend/src/storage/content/content-loader-user-sets.test.ts` :: `keeps the origin of a deck imported from Anki (#4253)`<br>`backend/tests/test_content_loader_routes.py` :: `test_save_user_set_stores_every_origin` |

## Geräte, Server und KI

### PRIO 5: AI FEATURES (braucht echten API-Key) (TS-0099)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0732 | Eine importierte Sitzung beginnt von selbst mit der ersten Frage der KI (#3806) | `e2e/dexie/import-session-opening-once.spec.ts` :: `a reload, a re-open and a second tab resume the stored conversation without a provider request`<br>`frontend/src/components/session/assistant-ui/AssistantUiThread.opening.test.tsx` :: `opens with an assistant bubble and NEVER a user bubble` |

### Stapel-Generierung „Übungen für alle Lektionen" (#1896) (TS-0100)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0735 | Der Knopf zum Erzeugen aller Übungen ist gesperrt und nennt den Grund, wenn jede Lektion schon Übungen hat (#1896) | `e2e/dexie/batch-generate-disabled.spec.ts` :: `disabled when every lesson has exercises, active otherwise` |

### „KI fragen"-Button in Lektionen (#2693) (TS-0101)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0741 | Der Schalter für KI fragen bleibt nach dem Neuladen erhalten (#2693) | `frontend/src/pages/system/Settings.test.tsx` :: `initialises from a persisted opt-out`<br>`frontend/src/pages/system/Settings.test.tsx` :: `flipping the toggle persists the new value` |

### KI-Schlüssel-Tresor Import (#1765 / #1769) (TS-0102)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0742 | "Importieren" in den KI-Einstellungen springt zum Schlüssel-Import unter "Daten" (#1765) | `e2e/dexie/key-import-flow.spec.ts` :: `Import button on the AI tab jumps to the Data import block` |

### Cross-App-Tresor-Import (Topos → Adaptive Learner) (#2512) (TS-0103)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0749 | Eine falsche Passphrase ergibt eine Warnung und schreibt keinen Schlüssel (#2512) | `frontend/src/components/settings/ai/AiKeyVaultProvider.import.test.tsx` :: `still rejects a wrong passphrase without writing any key` |
| TC-0750 | Der Schlüssel-Export trägt weiterhin die Formatkennung "adaptive-learner-keys" (#1769) | `e2e/dexie/key-import-flow.spec.ts` :: `paste-import writes the key and the AI tab reflects it without reload` |

### Übersetzte Bedientexte und Vorlesetexte (#3425) (TS-0130)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0941 | Der Antwortvergleich wird in der UI-Sprache vorgelesen (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0942 | Die leeren Kartenfelder sagen, was hineingehört (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0943 | Die Anki-Seite nennt die Kartentypen in der UI-Sprache (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0944 | Die Sterne im Lernpfad und auf dem Dashboard werden als „2 von 3 Sternen“ vorgelesen (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |
| TC-0945 | Der X-Knopf beider Teilen-Dialoge heißt in der UI-Sprache „Schließen“ (#3425) | `e2e/dexie/interface-language.spec.ts` :: `TC-0941, TC-0942, TC-0943, TC-0944, TC-0945: the labels for screen readers and the empty fields speak German` |

### Seitentitel im Browser-Tab (#3431) (TS-0131)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0946 | Jede Seite hat ihren eigenen Titel im Browser-Tab (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |
| TC-0947 | Der Tab-Titel folgt einem Sprachwechsel ohne Neuladen (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |
| TC-0948 | Beim Zurückgehen im Browser erscheint der Titel der jeweiligen Seite (#3431) | `e2e/dexie/interface-language.spec.ts` :: `TC-0946, TC-0947, TC-0948: every page has its own title, in the language of the interface` |

### Vorlesen für diese Lektion beenden (#3760) (TS-0132)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0957 | Das X am Player beendet das Vorlesen und schaltet es für diese Lektion aus (#3760) | `e2e/dexie/lesson-tts.spec.ts` :: `auto-read mode reads each step on display`<br>`frontend/src/hooks/lesson/audio/useLessonAutoRead.test.ts` :: `stops the stream and keeps this lesson quiet without touching the setting` |

### Banner „Zum Startbildschirm hinzufügen" als Karte im Dashboard (#3782) (TS-0134)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0968 | Startseite, Onboarding und Assessment zeigen auf dem Telefon keinen Installations-Banner über den Knöpfen (#3782) | `e2e/dexie/install-prompt-reach.spec.ts` :: `start page: start button and legal links`<br>`e2e/dexie/install-prompt-reach.spec.ts` :: `onboarding: create the project, then both invitation choices`<br>`e2e/dexie/install-prompt-reach.spec.ts` :: `assessment: next question and continue later` |
| TC-0970 | "Fortschritt zurücksetzen" am Ende der Lern-Einstellungen bleibt trotz Installations-Banner antippbar (#3782) | `e2e/dexie/install-prompt-reach.spec.ts` :: `settings, learning: reset progress` |

### „Was ist neu"-Hinweisfenster bleibt schließbar (#2266) (TS-0110)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0787 | Ein Klick in die Karte mit den Neuerungen schließt sie nicht | `frontend/src/components/pwa/DesktopUpdateHost.test.tsx` :: `keeps a click inside the What's new card from closing it` |

### Inhalte laden nichts von fremden Servern (#3803) (TS-0138)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0989 | Die Video-Karte in der Zusammenfassung lädt kein Vorschaubild von YouTube und öffnet das Video in einem neuen Tab (#3803) | `e2e/dexie/external-hosts.spec.ts` :: `main surfaces, a lesson with remote images and YouTube resources`<br>`frontend/src/shared/media/ResourceCard.test.tsx` :: `opens the video on YouTube only through the link, in a new tab` |
| TC-0993 | Ein Set mit eigenen Bildern zeigt sie in der Bildauswahl-Übung (#3803) | `e2e/dexie/external-hosts.spec.ts` :: `main surfaces, a lesson with remote images and YouTube resources` |

### LAN-Synchronisation trägt keine API-Schlüssel (#3854) (TS-0140)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1000 | Der Abgleich im lokalen Netz überträgt keine API-Schlüssel (#3854) | `frontend/src/storage/sync/sync-secrets.test.ts` :: `pushes user_settings without any API key`<br>`frontend/src/storage/sync/sync-secrets.test.ts` :: `neither pushes nor requests the api_key_backups rollback cache`<br>`backend/tests/test_sync_no_api_keys.py` :: `test_pull_serves_no_api_key` |

### PRIO 10: Selektiver Datenexport - Sprachaufnahmen-Kategorie (#2840) (TS-0116)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1039 | Nach dem Einspielen eines Backups gilt wieder die Einstellung, die im Backup steht (#3789) | `frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `returns a setting changed after the backup to the backup's value`<br>`e2e/dexie/backup-user-data-restore-survives-reload.spec.ts` :: `TC-0006, TC-0070: a restored set status is still there after the next app start` |
| TC-1040 | Ein Backup von einem anderen Gerät überschreibt das eigene Diagnose-Protokoll und seinen Schalter nicht (#3789) | `frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `keeps the restoring device's own log and switch`<br>`frontend/src/lib/backup/localStorageRestorePolicy.test.ts` :: `carries the log and the switch in the export` |

### Foto-Zwischenspeicher beim Figuren-Wechsel (#2862) (TS-0118)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0819 | Vor dem Ersetzen eines eigenen Fotos fragt die App nach, Abbrechen ändert nichts | `frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `asks before replacing an uploaded photo and saves only on confirm`<br>`frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `cancel keeps the photo and stashes nothing` |
| TC-0822 | Der Wechsel von Figur zu Figur fragt nicht nach | `frontend/src/components/settings/controls/profile/PresetAvatarPicker.test.tsx` :: `switches figure to figure without asking` |

### Avatar-Rahmen (#2850) (TS-0119)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0828 | Mit zu wenig XP ist der Kauf gesperrt und es wird nichts abgezogen | `frontend/src/components/settings/controls/profile/AvatarFrameControl.test.tsx` :: `an unaffordable XP frame cannot be bought`<br>`frontend/src/storage/gamification/purchases-dexie.test.ts` :: `affordability boundary: %s`<br>`backend/tests/test_xp_purchase_ledger.py` :: `test_affordability_boundary` |

### Wiederholung: nur Fehler, keine Endlosrunde (#3170) (TS-0120)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0835 | Eine weitere Wiederholungsrunde zeigt nur die noch nicht gespielten Elemente und endet dann | `frontend/src/hooks/lesson/modes/useReviewLesson.remaining.test.ts` :: `happy path: a capped round leaves the unplayed rest; the next round presents only that rest, then ends`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `#664: subtitle shows '{shown} of {due}' when the pool is capped`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `offers another round when more are still due (#718)`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `hides the another-round offer when nothing else is due (#718)` |
| TC-0836 | Wiederholung zählt die abgedeckten Elemente und nicht die Aufgaben (#3170) | `frontend/src/pages/lesson/Review.test.tsx` :: `#3170: the subtitle counts the elements the steps cover, not the steps`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `renders the summary at index past last step`<br>`frontend/src/hooks/lesson/modes/useReviewLesson.remaining.test.ts` :: `repro: 3 cards collapse to 1 matching step; its recording plays all 3 -> remaining 0` |

### Wiederholungssitzung auf der Runner-Hülle (EXP-052 Scheibe 1, #3169) (TS-0121)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0842 | Wiederholung: Zurück ist im ersten Schritt gesperrt und führt danach einen Schritt zurück (#3169) | `frontend/src/pages/lesson/Review.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/Review.runner.test.tsx` :: `reproduction + happy path: going back to an answered step locks it and records nothing twice` |
| TC-0846 | Wiederholung: Zurück zu einer noch offenen Aufgabe lässt sie beantwortbar (#3169) | `frontend/src/pages/lesson/Review.runner.test.tsx` :: `edge: going back to a step never answered keeps it open` |
| TC-0849 | Wiederholung: Laden, nichts fällig, nicht heruntergeladen und Fehler zeigen je ihre Seite (#3169) | `frontend/src/pages/lesson/Review.test.tsx` :: `renders the empty state with a back-to-dashboard CTA`<br>`frontend/src/pages/lesson/Review.test.tsx` :: `renders the not-cached state with a goto-content CTA`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j` |

### Zufallsmodus auf der Runner-Hülle (EXP-052 Scheibe 2, #3169) (TS-0122)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0852 | Zufallsmodus: Zurück ist im ersten Schritt gesperrt und führt danach einen Schritt zurück (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: going back to an answered step locks it and records nothing twice` |
| TC-0854 | Zufallsmodus: Zurück zu einer noch offenen Aufgabe lässt sie beantwortbar (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `edge: going back to a step never answered keeps it open` |
| TC-0855 | Beim Mischen prüft die Eingabetaste erst die Antwort und geht dann weiter (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `%s: Enter neither checks nor advances` |

### Endlosmodus auf der Runner-Hülle (EXP-052 Scheibe 2, #3169) (TS-0123)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0866 | In der Endlos-Übung prüft die Eingabetaste erst die Antwort und holt dann die nächste Karte (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0868 | Endlosmodus: Eine wiederkehrende Karte ist wieder offen und zählt als neuer Versuch (#3169) | `frontend/src/pages/lesson/ShuffleEndless.runner.test.tsx` :: `reproduction: a repeated card (same step id) is a fresh, answerable step` |

### Adaptive Lektion auf der Runner-Hülle (EXP-052 Scheibe 3, #3169) (TS-0124)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0874 | Die adaptive Lektion beginnt mit der Theorieseite der Lektion, aus der die Fehler stammen (#3224) | `frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `happy path: the footer on the theory page shows Next, not Check`<br>`frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `happy path: Next leads from the theory page to the first exercise, with Check`<br>`frontend/src/pages/lesson/AdaptiveLesson.theory.test.tsx` :: `edge: Enter on the theory page moves on to the first exercise`<br>`frontend/src/components/lesson/runner/RunnerStep.test.tsx` :: `reproduction: a theory step renders its content, not the exercise dispatcher`<br>`e2e/dexie/adaptive-lesson.spec.ts` :: `seed errors, then generate + complete the adaptive lesson` |
| TC-0875 | Zurück ist im ersten Schritt gesperrt und führt danach einen Schritt zurück | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice` |
| TC-0876 | In der adaptiven Lektion prüft die Eingabetaste erst die Antwort und geht dann weiter (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `reproduction + happy path: Enter checks the answered step, a second Enter advances`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0877 | Ein bereits beantworteter Schritt ist beim Zurückgehen gesperrt und zählt nur einmal | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `free_text reconstructs the answer + result, input locked` |
| TC-0878 | Adaptive Lektion: Zurück zu einer noch offenen Aufgabe lässt sie beantwortbar (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `edge: going back before answering keeps the step answerable` |
| TC-0882 | Die adaptive Lektion zeigt für Laden, keine Fehler, fehlendes Set und Ladefehler den passenden Bildschirm | `frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders empty state when the user has no active errors`<br>`frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders error state when storage throws`<br>`frontend/src/pages/lesson/AdaptiveLesson.test.tsx` :: `renders not-cached state when setId isn't in user's downloaded sets`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j`<br>`frontend/src/components/lesson/runner/RunnerStatusView.test.tsx` :: `hides the raw error outside Dev Mode`<br>`frontend/src/components/lesson/runner/RunnerStatusView.test.tsx` :: `appends the raw error in Dev Mode` |

### Fehler wiederholen auf der Runner-Hülle (EXP-052 Scheibe 3, #3169) (TS-0125)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0885 | Fehler wiederholen: Zurück ist im ersten Schritt gesperrt und führt danach einen Schritt zurück (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `boundary: the first step has no previous step`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice` |
| TC-0886 | Fehler wiederholen: Eine beantwortete Aufgabe bleibt beim Zurückgehen gesperrt und zählt nur einmal (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `merge condition: going back to an answered step locks the input and records nothing twice`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `free_text reconstructs the answer + result, input locked`<br>`frontend/src/components/exercises/renderers/exercise-controlled.test.tsx` :: `cloze reconstructs the blanks + result, inputs locked` |
| TC-0887 | Fehler wiederholen: Zurück vor dem Beantworten lässt die Aufgabe offen (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `edge: going back before answering keeps the step answerable` |
| TC-0888 | Fehler wiederholen: Enter prüft, das zweite Enter geht weiter, ohne Antwort passiert nichts (#3169) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `Enter checks an answered exercise, then advances (#154)`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `%s: Enter neither checks nor advances` |
| TC-0892 | Erneut versuchen bringt nur die noch falschen Aufgaben, und zwar wieder beantwortbar (#3169) | `frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `re-opens the still-wrong exercise and keeps a hint revealed in round one`<br>`frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `still-wrong after replay → offers a retry of only the still-wrong` |
| TC-0894 | Fehler wiederholen ohne Aufgaben zeigt einen Leertext und den Weg zum Dashboard (#3169, #3203) | `frontend/src/pages/lesson/ErrorReplayLesson.test.tsx` :: `shows the empty state when there's no router state`<br>`frontend/src/components/lesson/runner/RunnerStatusView.keys.test.tsx` :: `kind %s reads %s from %j`<br>`frontend/src/components/lesson/runner/policies.test.ts` :: `ErrorReplay reads the existing replay empty text and the lesson's load-failed line` |

### Kompakter Kopf der Runner-Hülle am Telefon (#3173, #4098) (TS-0144)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-1036 | Am Desktop zeigen die Übungsseiten den vollen Kopf mit Titel und Untertitel und ohne „Optionen" (#4098) | `frontend/src/components/lesson/runner/RunnerHeader.test.tsx` :: `renders the back button, the full title and the subtitle under the prefix`<br>`frontend/src/components/lesson/runner/RunnerHeader.test.tsx` :: `renders the full header on a wide desktop viewport`<br>`frontend/src/pages/lesson/AdaptiveReplay.runner.test.tsx` :: `renders the transparency block under the title through headerExtra` |

### A2. Mobile Scroll-to-Error (#2039, Visual-Device-Check vor Merge) (TS-0002)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0008 | Ein Formularfehler oberhalb des sichtbaren Bereichs lässt sich durch Abschicken von unten auslösen (#2036) | `e2e/dexie/create-lesson-validation-scroll.spec.ts` :: `normal path: invalid Next brings the title + error into view, focused` |
| TC-0009 | Nach einem ungültigen Abschicken scrollt das Formular zum ersten Fehlerfeld und setzt den Fokus darauf (#2036) | `e2e/dexie/create-lesson-validation-scroll.spec.ts` :: `normal path: invalid Next brings the title + error into view, focused` |

### A5. Wizard-Schritt-Reset (#2061, gemerged) - kurz, auch am Desktop möglich (TS-0006)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0021 | Der Kapitelwechsel bleibt in Schritt 2 und zeigt die Aufgaben der neuen Lektion (#2061) | `frontend/src/pages/lesson/CreateLesson.multi-lesson-edit.test.tsx` :: `keeps the current step when switching lesson (#2061)` |

### A6. Lektionsreihenfolge verschieben (#2172, gemerged) (TS-0007)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0024 | Die erste Lektion lässt sich nicht weiter nach oben, die letzte nicht weiter nach unten verschieben (#2172) | `frontend/src/components/content/lessons/SetLessonList.test.tsx` :: `disables Up on the first row and Down on the last (edge behaviour)` |

### Lektion verlassen führt zum Set (#2811) (TS-0076)

| TC | Was geprüft wird | Test |
|----|----|----|
| TC-0559 | Pausieren oder Abbrechen einer Lektion führt auf die Set-Seite mit der Lektionsliste (#2811, #4432) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0559: ${name} a lesson leads to the set page (#4432)` |
| TC-0560 | „Verlassen“ nach der Zusammenfassung führt auf die Set-Seite, wo die Lektion als abgeschlossen markiert ist (#2811) | `e2e/dexie/set-navigation.spec.ts` :: `TC-0560: leaving the summary leads to the set page, with the lesson marked as done` |
