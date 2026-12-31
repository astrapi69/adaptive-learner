# Was ist neu (v1.61 – v2.20)

Ein nutzerorientierter Überblick über die Releases seit v1.61.0.
Die vollständigen, technischen Notizen pro Version stehen unter
[GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases).

---

## v2.20.2 - Eigene Lektionen lassen sich wieder speichern

- **Desktop-App und eigener Server (Update empfohlen)**: Seit v2.19.0 ließen
  sich dort selbst erstellte Lektionen nicht speichern. „Lektion erstellen“ und
  „Tabelle importieren“ endeten mit einer Fehlermeldung. Die Online-Version im
  Browser war nicht betroffen.
- **Direkte Links**: Öffnest du eine Lektion in einem neuen Browser direkt über
  ihren Link, zählt sie jetzt wie gewohnt. Bisher fehlten danach Fortschritt
  und Wiederholungen.

## v2.20.1 - Aufräumen im Launcher löscht keine Lerndaten mehr

- **Launcher unter Linux (Update empfohlen)**: „Jetzt aufräumen“ löschte
  Datenbank und KI-Schlüssel, wenn die App auf demselben Rechner auch aus dem
  Quellcode läuft. Drücke den Knopf in älteren Launchern nicht. Daten einer
  Installation mit dem Launcher waren nicht betroffen.

## v2.20.0 - Aus Tabellen werden Lektionen, Wissen, das bleibt

- **Tabelle importieren**: Füge unter Inhalte > Importieren Zellen aus
  Excel, LibreOffice oder Google Sheets ein oder wähle eine CSV-Datei. Du
  sagst, was in den Spalten steht, und die App baut daraus Lektionen.
- **Set senden**: „Senden“ bei einem eigenen Set öffnet das Teilen-Menü
  deines Geräts mit dem Set als Datei.
- **Vorschau beim Schreiben**: Der Lektions-Assistent zeigt die Aufgabe so,
  wie Lernende sie sehen, neben dem Editor oder auf dem Telefon hinter einem
  Umschalter.
- **Wortbank**: Ein Lückentext lässt sich mit Wörtern aus einer Wortbank
  beantworten, ohne zu tippen. Im Lektions-Assistenten legst du fest, wie
  geantwortet wird.
- **Was bleibt**: Die Statistikseite zeigt, wie viele fällige
  Wiederholungen du ohne Tipp richtig beantwortet hast und wie viele das pro
  Lernstunde sind.
- **Kleinere Backups**: Heruntergeladene Sets kommen als Verweis in das
  Backup und werden beim Wiederherstellen neu heruntergeladen. Mit
  „Heruntergeladene Inhalte einschließen“ kommen sie vollständig hinein. Das
  Backup-Format ist jetzt 1.12.0; ältere Backups lassen sich weiterhin
  wiederherstellen.
- **Behoben**: Eine beendete Lektion erscheint nicht mehr als pausiert. Beim
  Auswählen einer Option springt die Seite nicht mehr weg. Vorlesen benutzt
  keine Stimme einer anderen Sprache mehr. Eine defekte Lektion verdeckt
  nicht mehr die übrigen Lektionen ihres Sets.

## v2.19.0 - Ein Tagesplan, Wiederholung mit Kontext

- **Tagesplan**: Das Dashboard kann deinen Tag planen. Schalte ihn unter
  Einstellungen > Lernen > Motivation und Routine ein. Er verteilt fällige
  Wiederholungen und die nächste Lektion jedes begonnenen Sets auf deine
  Tageszeit, zeigt, was nicht mehr hineinpasst, und „Heutige Einheit
  starten" öffnet den nächsten Punkt. Eine zweite Einstellung legt fest, wie
  viel des Plans auf neuen Stoff entfällt. Ist der Plan an, richten sich die
  Missionen des Tages nach ihm.
- **Tagesziel in Minuten**: Das Tagesziel zählt Minuten und erscheint als
  Fortschrittsring.
- **Wiederholung mit Kontext**: Jeder Wiederholungsschritt bietet die
  Theorie der Lektion an, aus der er stammt. In Wiederholungssitzung,
  Zufallssitzung, Endlos-Übung, adaptiver Lektion und „Fehler wiederholen"
  behält eine Zuordnungsaufgabe die Spaltenbeschriftung und die
  Sprachausgabe ihres Sets statt „Begriff / Übersetzung", und Beispiele
  erscheinen wie in der Lektion. Der Übungsschwerpunkt und der
  Wiederholungsbericht nennen jedes Element mit seinem Text statt mit einer
  internen Kennung.
- **Kompakter Kopf**: Auf dem Telefon oder bei geöffneter Tastatur zeigen
  Lektionen einen kompakten Kopf; sein Optionen-Knopf öffnet Titel und
  Sitzungsdetails. Auf einem schmalen Telefon bleiben die Lektionsoptionen
  im Bildschirm. In Safari auf dem iPhone bleibt die Seite nach dem Tippen
  einer Antwort und dem Weitergehen nicht mehr halb verschoben.
- **Backups**: Ein Backup sichert nur noch den aktuellen Lernenden. Beim
  Wiederherstellen bleiben das Diagnoseprotokoll und der Diagnoseschalter
  des wiederherstellenden Geräts unberührt, und das vollständige Backup
  unter Einstellungen > Daten > Daten-Export enthält dasselbe wie „Backup
  erstellen". Das Backup-Format bleibt bei 1.10.0.
- **Lektionen und Sets**: Lektionen mit Titeln in einer nicht-lateinischen
  Schrift landen nicht mehr im selben Set, und das Erstellen einer Lektion
  ersetzt kein gleichnamiges eigenes Set mehr. Eigene Lektionen zeigen
  „Eigene Lektion". Das Entfernen eines Inhalts-Repositorys löscht seine
  heruntergeladenen Lektionen, wie die Bestätigung sagt. Ein Kurzlink auf
  ein neu veröffentlichtes Set öffnet es schon beim ersten Besuch.
- **Lektionen mit einer KI schreiben**: Eine neue Hilfeseite nennt die
  öffentlichen Links, die du einer Chat-KI gibst, bietet einen Prompt zum
  Kopieren und zeigt, wie du das Ergebnis prüfst.

## v2.18.0 - Auf ein Backup zurücksetzen, ruhigere Wiederholung

- **Auf das Backup zurücksetzen**: Beim Wiederherstellen eines Backups gibt
  es jetzt zwei Möglichkeiten. „Zusammenführen" bleibt die Voreinstellung
  und löscht weiterhin nichts. „Auf das Backup zurücksetzen" bringt deinen
  Fortschritt, deine eigenen Lektionen und deine heruntergeladenen Sets nach
  einer Bestätigung auf den Stand des Backups und entfernt, was darin neuer
  ist. Einstellungen kommen aus dem Backup, soweit es sie enthält; der Rest,
  etwa ein nach dem Backup gesetzter Set-Status, bleibt. Die Bestätigung
  bietet zuerst ein Backup des jetzigen Stands an. Es geschieht ganz oder
  gar nicht, behält deine KI-Schlüssel und andere Profile und wird für ein
  Backup eines anderen Profils nicht angeboten. Die Zahl auf dem
  Wiederherstellen-Knopf nennt nach derselben Regel, die die
  Wiederherstellung anwendet, was sie hinzufügt und aktualisiert, und eine
  Wiederherstellung bringt eine Lektion zurück, die du nach dem Backup aus
  einem eigenen Set entfernt hast.
- **Wiederholung zählt nur, was sie stellen kann**: Elemente, deren Übung
  oder Lektion ein Set-Update entfernt hat, bleiben nicht mehr ewig fällig,
  und Dashboard, Kopfzeilen-Abzeichen und Erinnerung zählen sie nicht mehr.
  Wiederholungskarten, die vor der dauerhaften ID ihres Inhalts angelegt
  wurden, behalten ihren Fortschritt. Die Zusammenfassung der Wiederholung
  bietet keine weitere Runde mehr an, wenn sich keine Frage bilden lässt.
- **Geteilte Sets**: Ein geteiltes Set bekommt einen kurzen Link, über den
  der Empfänger es öffnen kann. Beim Teilen einer einzelnen Lektion ohne
  GitHub-Token landet die Lektion nicht mehr in der Adresse, die GitHub
  öffnet; du lädst die Datei herunter und fügst sie ein.
  Findet ein kurzer Link kein Set und gibt es eine neuere Version der App,
  bietet die Seite zuerst das Update an; danach öffnet sich derselbe Link
  erneut.
- **Lektionen und Sets**: Beim Öffnen einer Lektion verschiebt sich der
  erste Schritt nicht mehr, sodass ein Tipp auf der Option landet, die du
  siehst. Ein Gerät mit zwei Versionen eines Sets liest jetzt die neuere.
- **Ehrliche Einstellungen**: Der Schalter „KI-Antworten automatisch
  abspielen" ist aus Einstellungen > Stimme verschwunden, weil er nie etwas
  bewirkt hat. Der Bereich Sync sagt, dass Kopplung und Sync noch in
  Vorbereitung sind.
- **Backups**: Backups dieser Version haben das Format 1.10.0. Es liest jedes
  ältere Backup. Stelle ein Backup dieser Version nur in dieser oder einer
  neueren Version wieder her; eine ältere Version verwirft den Grund, warum
  ein Element zurückgezogen wurde.

## v2.17.1 - Kontaktadresse im Impressum

- **Impressum und Datenschutzerklärung**: Sie nennen die richtige
  Kontaktadresse, asteri.raptis@gmail.com, in allen acht Hilfesprachen.
  v2.17.0 zeigte dort die Adresse für GitHub-Mails, die nicht für Anfragen
  gedacht ist.

## v2.17.0 - Was dein Gerät verlässt; Korrekturen und Prüfungen

- **Datenschutz**: Die Datenschutzerklärung ist neu geschrieben und in allen
  acht Hilfesprachen da. Sie beschreibt, wann und wohin Daten dein Gerät
  verlassen, und verwendet als Rechtstext die förmliche Anrede. Die
  Dokumentationsseiten laden nichts mehr von anderen Servern als GitHub
  Pages, wo sie liegen, und ihre Suche hängt deine Suchbegriffe nicht mehr
  an die Adressen der Treffer. Bilder und Videos, die ein Lerninhalt oder
  eine KI-Antwort über eine Adresse im Netz einbindet, erscheinen als Link
  und laden erst nach deinem Klick, auch wenn sie auf GitHub liegen; Bilder
  in Übungen, die ein Set als eigene Dateien mitbringt, kommen wie bisher
  mit dem Set. Links aus der App senden keinen Referrer.
- **Vorlesen**: Die App bevorzugt eine Stimme auf deinem Gerät. Eine Online-Stimme liest nur, wenn es für die
Sprache keine Stimme auf dem Gerät gibt, wenn du selbst eine gewählt hast
oder wenn der Browser kurz nach dem Laden einer Seite seine Stimmen noch
nicht gemeldet hat; dann nimmt er seine eigene Standardstimme, und die kann
eine Online-Stimme sein. Das X im Vorlese-Player beendet das Vorlesen
  für diese Lektion.
- **Fehlerbericht und KI**: Umgebungsinformationen und Aktionsverlauf sind
  nicht mehr vorab angehakt und kommen nur in den Bericht, wenn du sie
  ankreuzt. Die Hinweise der KI-Prüfungen sagen jetzt, was gesendet wird.
  Eine Sitzung aus einem importierten Chat schickt ihre KI-Eröffnung nur
  einmal, nicht bei jedem Neuladen.
- **Fehler korrigieren**: Hatte ein Durchgang Fehler, bietet die kompakte
  Zusammenfassung „Fehler korrigieren" an. „Deine Korrekturen" zeigt danach,
  was korrigiert und was noch offen ist, und die ausführliche Auswertung
  markiert jeden Fehler genauso. Erreichst du die Zusammenfassung, ist die
  Lektion abgeschlossen, und sie zeigt die Zeit dieses Durchgangs.
- **Prüfungen**: Bringt ein Set eigene Bewertungsregeln mit, wird die
  Prüfung danach bewertet. Eine angefangene Prüfung zählt nur in einem Zug
  und beginnt neu, statt fortgesetzt zu werden, und eine in einem anderen
  Modus begonnene Runde läuft nicht als Prüfung weiter. Den Modus kannst du
  bis zur ersten Antwort wechseln.
- **Weiterlernen und Tippen**: Eine pausierte Lektion öffnet bei dem
  Schritt, den du zuletzt besucht hast. Ein Tipp trifft, was du siehst, auch
  auf dem iPhone, und ein Tipp auf ein schon gepaartes Zuordnungsfeld wählt
  es aus, statt das Paar zu lösen. Die Hinweise zum Installieren der App
  sind Karten auf dem Dashboard und verdecken keine Schaltflächen mehr.
- **Backups**: Importierst du das Backup eines anderen Profils, landet sein
  Lernstand im aktiven Profil, und der Dialog sagt es vorher. Abzeichen und
  Serie bleiben erhalten, und verbundene Repositories, eingelöste
  Einladungen und KI-Prüfberichte kommen mit.
- **Backups aus v2.17**: Spiele ein Backup aus dieser Version nur in v2.17
  oder neuer ein; ältere Versionen lassen die neuen Teile ohne Hinweis weg.
  Aktualisiere die Desktop-App, bevor du dort ein Backup aus der
  Browser-Version einspielst.
- **Lektionen erstellen und teilen**: Lokal speichern braucht nur eine
  gültige Lektion, auch mit einer einzigen Übung; die Mindestanforderungen
  gelten erst fürs Teilen. „Speichern und teilen" öffnet das Teilen für die
  gespeicherte Lektion, und ein Set, das keine Sprache lehrt, teilst du ohne
  Niveau.
- **In deiner Sprache**: Fehler der Repository-Prüfung, Markdown- und
  PDF-Berichte und der Titel im Browser-Tab erscheinen in deiner
  App-Sprache, und Screenreader lesen Antwortvergleich und Sterne darin vor.
  Jede Hilfeseite gibt es jetzt in allen acht Hilfesprachen, und App und
  Hilfe sagen einheitlich „Sitzung" und „Serie".

## v2.16.0 - Fehler, die sagen, was los ist; ein Regelwerk für Lektionen

- **Sichtbare Fehler**: Eine gescheiterte Tutor-Antwort zeigt einen
  Hinweis mit „Erneut versuchen" statt einer leeren Sprechblase, und eine
  Sitzung, deren Verlauf nicht geladen werden konnte, sagt das, statt
  gelöscht zu wirken. Eine abgestürzte Seite bietet einen Rückweg und eine
  Fehlermeldung an; ohne Verbindung steht dort „Keine Verbindung zum Server".
- **Ein Regelwerk für Lektionen**: Übungseditor, Teilen-Prüfung und
  Repository-Prüfung folgen der Content-Engine. Eine Zuordnung braucht ein
  vollständiges Paar, und Freitext unterscheidet Groß- und Kleinschreibung
  nur, wo die Übung das verlangt.
- **Desktop-App**: Zuordnungen aus Karten zeigen ihre Paare, Lektionen
  erben das Sprachpaar ihres Sets, und Set-IDs mit Umlauten werden
  akzeptiert.
- **Backups** enthalten jedes gespeicherte Feld und lassen sich zwischen
  Desktop-App und Browser-Version wiederherstellen; Browser-Backups
  enthalten nie deinen API-Schlüssel; „Alle Daten löschen" leert alles.
- **Lektionen**: Der Bildschirm bleibt während einer Lektion an, ein
  App-Wechsel speichert deine Stelle, und „Neu starten" fragt nach.
- **Telefone**: Unter 1280 px gibt es das kompakte Menü, und Dashboard,
  Fortschrittsdiagramme und Listen passen auf den Bildschirm.

## v2.15.0 - Tiefere Übungen, kompakte Lektionsauswertung

- **Parametrische Übungen**: Eine Lektion kann Variablen festlegen, deren
  Werte bei jedem Versuch neu gezogen werden; Zahlenantworten werden mit
  einer Toleranz bewertet.
- **Drei neue Übungstypen**: Hotspot, Parsons und Sortieren, alle im
  Lektions-Editor erstellbar.
- **Erklärungen nach der Antwort**; wer eine Lektion aus Text erstellt, kann
  sie von der KI schreiben lassen.
- **Kompakte Zusammenfassung** am Lektionsende (Ergebnis und XP), sofern du
  die Abschnitte nicht angepasst hast; die **ausführliche Auswertung** öffnet
  den vollständigen Rückblick.
- **Einstellungen neu gegliedert**: beschriftete Bereiche mit Abschnittsleiste
  auf den Reitern Lernen und Daten; die Desktop-App listet ihre installierten
  Plugins.
- **Aktualisieren** unter Meine Inhalte spielt alle verfügbaren Set-Updates
  auf einmal ein, außer denen, die den Lernfortschritt betreffen würden; der
  Inhalte-Hub hat einen eigenen Reiter Erstellen.
- Impressum und Datenschutzerklärung auf Deutsch und Englisch;
  Telefon-Korrekturen für die iOS-Tastatur, volle Kopfzeilen und die
  Reiterleisten der Hubs.

## v2.14.0 - Spielmodus und Arcade

- **Optionaler Spielmodus**: Combo-Serien, fliegende Punkte, Checkpoints,
  Antwort-Physik, Herzen und Countdown sowie ein eigenes Sound-Set.
- **Arcade-Minispiele**, per XP freigeschaltet (Lern-Memory, Snake,
  TicTacToe, Simon), dazu Blitzrunden beim Set-Abschluss.
- Farbvarianten für das Maskottchen; Avatar-Vorlagen und Rahmen, die an
  Level und Abzeichen gebunden sind.
- **Set-Seiten** listen ihre Lektionen mit Fortschritt, beim Verlassen einer
  Lektion geht es zurück zum Set, und eine Set-Abschluss-Übersicht sammelt
  jeden Fehler des Sets.
- Neuer Einstellungsreiter **Diagnose & Support**.
- Drei neue Erweiterungstypen im Erstellungs-Assistenten: Sprechen und
  Aufnehmen, Audio-Auswahl, Audio-Kacheln.

## v2.13.0 - Übungstypen umwandeln

- **Übungstyp direkt im Lektions-Editor ändern**; der Wiederholungsverlauf
  bleibt erhalten, soweit der Inhalt bestehen bleibt, und die KI füllt Felder,
  die eine Umwandlung leer lässt.
- **Als Kopie bearbeiten** direkt am heruntergeladenen Set; deine Kopie ist
  als eigene Bearbeitung markiert, und ein erneuter Import behält den
  Wiederholungsverlauf unveränderter Übungen.
- Die Korrekturrunde am Lektionsende zeichnet Antworten wieder auf, und das
  Vorlesen hält den Bildschirm wach.

## v2.12.0 - Set neu beginnen

- Ein abgeschlossenes Set als **neuen Durchgang** starten, während der
  Wiederholungsverlauf weiterläuft.
- Anbieterschlüssel aus einem Topos-`.alk`-Export importieren; **Perplexity**
  kommt als KI-Anbieter dazu.

## v2.11.0 - Stabiler Lernfortschritt

- Der Lernfortschritt hängt an **stabilen Übungs-Identitäten**. Eine einmalige
  lokale Migration beim ersten Start ordnet den vorhandenen Fortschritt neu zu,
  sodass Inhaltskorrekturen keine Wiederholungskarten mehr verwaisen lassen.
- Zuordnungsübungen überarbeitet: Hilfe in der Knopfleiste, Fortschrittszähler
  oben.

## v2.10.0 - Sicherheit: standardmäßig nur lokal

- **Update empfohlen.** Desktop-Launcher und Compose-Datei binden die App jetzt
  an `127.0.0.1`. Vorher konnte jeder im selben Netz sie ohne Anmeldung öffnen,
  samt gespeicherter KI-Schlüssel.
- Wer die App bewusst von einem anderen Gerät erreichen will, setzt
  `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` in der `.env`, und zwar nur in einem
  Netz, dem man vertraut.

## v2.9.0 - Der Launcher lässt sich wieder schließen

- Der heruntergeladene Launcher beendet sich beim Schließen des Fensters, auch
  auf Desktops ohne Systemleiste (etwa Ubuntu GNOME). Die App läuft in Docker
  weiter.
- Die von dir gesetzte Lektionsreihenfolge steuert jetzt die Lernfolge, und
  Bearbeiten gehört zur einzelnen Lektion.

## v2.7.0–v2.8.2 - Launcher nutzt ein veröffentlichtes Image

- Der Desktop-Launcher **lädt ein veröffentlichtes, geprüftes Image**, statt
  auf deinem Rechner zu bauen (v2.7.0 wurde getaggt, seine Änderungen kamen
  erst mit v2.8.0 bei Nutzern an).
- Ein Hinweis hilft allen, deren Wiederholungsfortschritt für die korrigierten
  A1-Lektionen Japanisch, Koreanisch und Chinesisch verwaist war; er bietet
  zuerst eine Sicherung an und läuft nie automatisch.
- **Sicherheits-Patch v2.8.1/v2.8.2 (Update empfohlen)**: Das v2.8.0-Image
  zeigte im Image-Modus eine weiße Seite, und der nackte Container startet
  nicht mehr im Debug-Modus.

## v2.6.0–v2.6.1 - Neuer Sitzungs-Chat, Lektionen aus Büchern

- Der **Sitzungs-Chat** basiert jetzt auf assistant-ui.
- **Lektionen aus einem Buch erstellen**: EPUB, TXT, MD oder DOCX hochladen,
  Kapitel auswählen und pro gewähltem Abschnitt eine Lektion erzeugen.
- Der Diktat-Editor nimmt Audiodateien an; Content-Sets lassen sich über ihr
  Manifest ausblenden.
- Launcher: kontextbewusste Docker-Erkennung und übersetzte Launcher-Oberfläche.

## v2.5.0 - Vollständige Übungserstellung

- Jeder Kern-Übungstyp ist **im Lektions-Editor bearbeitbar**, Übungen lassen
  sich von Hand hinzufügen, und Multiple Choice ist mit Einzel- oder
  Mehrfachauswahl erstellbar.
- Ein **Erweiterungs-Assistent** deckt Kategorisierung, Fehlerkorrektur,
  Leseverstehen und bewertetes Quiz ab; das **Audio-Diktat** kommt als
  Erweiterungstyp dazu.

## v2.4.0 - Erweiterte Lektionserstellung

- Eine Wissenslektion aus **eingefügtem Lehrbuchtext** erstellen, eine eigene
  Lektion bearbeiten, eigene Lektionen zu einem Set bündeln und Kartenbilder
  hochladen.
- Freitext-Übungen akzeptieren **mehrere Antworten** und bieten bei einer
  falschen Antwort eine **KI-Zweitmeinung**.
- Der KI-Einstellungsreiter führt direkt zum Schlüsselimport.

## v2.3.0 - Überarbeiteter Lektionsplayer

- Einklappbares Optionsfeld, Pause-Knopf in der Fußleiste und ein schlankerer
  Titelbereich.
- **Hörübungen, bei denen zuerst zugehört wird**.
- Robusterer Import und Export von Lektions- und Set-Dateien.

## v2.2.0 - Erweiterungsübungen

- Vier **KI-erstellte Erweiterungs-Übungstypen** sowie natives Multiple Choice.
- Ein föderiertes **Content-Repository-Verzeichnis** mit Anmeldeablauf für
  eigene Repositories.
- Einfachere mobile Navigation ohne untere Reiterleiste.

## v2.1.0 - Feinschliff nach dem Start

- Das Entfernen eines Content-Repositorys **hinterlässt keinen
  Geisterfortschritt** mehr auf dem Dashboard, in der Wiederholungswarteschlange
  oder bei pausierten Lektionen.
- Einstellungen neu geordnet, Korrekturen am Lernpfad, ein gut auffindbarer
  **KI-fragen**-Knopf und robustere Content-Synchronisation.

## v2.0.0 - Öffentlicher Start

- Die erste Version für ein breites Publikum: kostenlos und quelloffen (MIT),
  offline-first, ohne Konto, verteilte Wiederholung, eigener KI-Schlüssel,
  eigene Lektionen erstellen und teilen, als PWA installierbar.
- Ein Meilenstein, kein technischer Bruch: keine inkompatible Änderung
  gegenüber v1.99.0.

## v1.99.0 - Mobile Absicherung

- **Multiple Choice als antippbare Antwortknöpfe**, was Fehltipper auf dem
  iPhone behebt.
- Gerätekorrekturen: iOS-Fokus-Zoom, das iPhone-Löschmenü und eine gemerkte
  Oberflächensprache.
- Sprachfilter unter Entdecken, Mehrfachauswahl unter Meine Inhalte,
  optionales automatisches Weiterschalten und eingebettete Beispiele.

## v1.97.0–v1.98.0 - Neugestalteter Inhalte-Hub

- **Meine Inhalte** zeigt nur heruntergeladene Inhalte; Import und Erstellung
  liegen im Import-Reiter; Listen- oder Rasteransicht und eine kompakte Such-
  und Filterleiste.
- Einklappbare Desktop-Seitenleiste und Status pro Set (aktiv, zurückgestellt,
  abgeschlossen) mit Löschen.
- Vertikale Desktop-Navigation und Direktlinks zu einem Set; Lückentext mit
  „alle zutreffenden auswählen"; Prüfungsantworten verlängern die
  Wiederholungsabstände; passwortgeschützter `.alk`-Export der KI-Schlüssel.
- Spanische und französische Übersetzungen überarbeitet.

## v1.95.0–v1.96.0 - Lernmodi

- Eine Lektion oder ein Set als **Üben, Prüfung, Auf Zeit oder Zufall**
  spielen, dazu „Fehler trainieren"; der Prüfungsmodus mit verzögertem
  Feedback, Ergebnisansicht, bestanden oder nicht bestanden und XP-Bonus.
- Modi **Umgekehrt und Endlos**, Einladungscodes zum Teilen von Inhalten und
  Umzug der Daten von der Online- auf eine lokale Installation.
- Ein Set in ein GitHub-Repository exportieren.

## v1.92.0–v1.94.1 - Offline- und Launcher-Absicherung

- Die installierte PWA läuft wie vorgesehen im **Browser-Speichermodus**, mit
  Korrekturen für Lernhilfe, Aussprache und Identität.
- **Desktop-Launcher**: Docker-first-Ablauf mit sichtbarem Fortschritt,
  einstellbaren Ports und einem dauerhaften Fenster; der Windows-Launcher baut
  wieder.
- Die Dialoge der KI-Inhaltsprüfung scrollen auf dem Desktop und zeigen, welcher
  Anbieter und welches Modell geprüft hat.

## v1.91.0 - Navigations-Umbau

- **Hauptnavigation von über 12 auf 7 gruppierte Einträge**
  reduziert (Dashboard, Lernpfad, Meine Inhalte, Entdecken,
  Fortschritt, Settings, Help) - ohne Funktionsverlust, jede
  Seite bleibt erreichbar ([Navigation](user-guide/navigation.md)).
- **Mobile Bottom-Tab-Leiste** (Lernen / Inhalte / Entdecken /
  Fortschritt / Mehr) mit „Mehr"-Bottom-Sheet.
- **ProgressHub** (`/progress`) gruppiert Übersicht / Statistik /
  Meine Pfade in Tabs; **DiscoverHub** (`/discover`) bekommt einen
  Import-Tab. Alte Links bleiben über Redirects gültig.
- Das PWA-Update-Banner taucht nach „Aktualisieren" nicht wieder auf.

## v1.90.0 - KI-Übungsgenerierung + Auto-Update

- **KI-Übungsgenerierungs-Pipeline**: Übungen für eine reine
  Theorie-Lektion erzeugen, mit Qualitäts-Gate, Typ-Balancierung,
  Regenerieren-mit-Feedback und Batch-Erzeugung für ein ganzes Set
  ([KI-Übungsgenerierung](features/ai-exercise-generation.md)).
- **Animierte Paar-Auflösung** in der Matching-Übung.
- **Test-Knopf pro Anbieter** in der Anbieter-Übersicht
  ([Einstellungen](user-guide/settings.md)).
- **Desktop-Auto-Update-Prüfung** über die GitHub-Releases-API.
- KI-Session-Antworten kommen jetzt in deiner UI-Sprache zurück.

## v1.87.0–v1.88.0 - Content-Entdeckung + QR-Sharing

- **Content-Entdeckung (`/discover`)**: ein Suchindex über die
  Bibliothek; der Set-Download ist hierher gewandert, getrennt von
  deinen lokalen „Meine Inhalte" ([Entdecken](features/discover.md)).
- **QR-Code-App-Sharing**: die App über einen scannbaren QR-Code
  teilen (kopieren / PNG laden / nativ teilen).
- **Curriculum-Builder** + tägliche Lern-Erinnerungen.
- **Koreanisch + Indonesisch** kommen dazu (jetzt 11 Sprachen).

## v1.86.0–v1.87.0 - KI-Inhaltsprüfung + `.alb`-Backup

- **KI-Inhaltsprüfung**: set-weite Qualitätschecks mit Report-UI,
  gecachtem Report + Markdown-Export und einem „KI-geprüft"-Badge
  ([KI-Inhaltsprüfung](user-guide/ai-validation.md)).
- **Medien-Integration**: ein „Vertiefe das Thema"-Lektionsabschnitt.
- **`.alb`-ZIP-Backup-Format** ersetzt den einzelnen JSON-Dump und
  trägt jetzt auch einen localStorage-Snapshot
  ([Backup und Wiederherstellung](features/backup.md)).

## v1.70.0–v1.84.0 - UX, Theming und TipTap 3

- **Erstinstallation-Restore**: eine leere Installation bietet im
  Onboarding „Aus Backup wiederherstellen" an.
- **Doku-Überarbeitung** + kontextsensitive In-App-Hilfe.
- **TipTap-Editor von v2 auf v3 migriert** (ganzer `@tiptap/*`-Stack).
- **Feature-Strategy-Gating**: KI-Funktionen wechseln ohne Reload
  zwischen aktiv / deaktiviert / versteckt.
- Umfangreiche Dark-Theme-Kontrast- und Mobile-Layout-Härtung.

## v1.69.0 - Beispiel-Links + Buchempfehlungen

- **Beispiel-Links in Theorie:** Ein Theorieschritt kann einen
  optionalen „Beispiel ansehen"-Link tragen.
- **Buchempfehlungen pro Domäne** im Content Browser
  ([Buchempfehlungen](content-creation/books.md)).
- **Enter-Shortcut auch im Fehler-Replay** („Fehler wiederholen").
- **Backup-Fix:** Set-Titel wird beim Wiederherstellen korrekt aus
  dem Manifest gelesen.

## v1.68.0 - Ergebnis-Export + Theorie-Rücklinks

- **Lektionsergebnis exportieren:** „Ergebnis kopieren" / „Als
  Datei speichern" (Markdown-Report für KI-Assistenten).
- **Theorie-Rücklinks:** Aus einer Übung zur passenden Theorie
  springen und zurück.
- **Zuordnungsübung überarbeitet:** farbige Paare + Nummern-Badges
  (farbenblind-sicher).
- **Dark-Mode-Kontrast** an mehreren Stellen korrigiert.

## v1.67.1 - Backup-Restore + Deploy-Stabilität

- Systematischer **Backup-Wiederherstellungs**-Fix.
- Auto-Neuladen bei veraltetem Deploy-Chunk.
- Subject-Filter-Politur (versteckt bei ≤ 1 Subject,
  meistgenutzt zuerst).

## v1.65.0 - Fortsetzbares Assessment + Enter-Shortcut

- **Fortsetzbares Assessment:** Test abbrechen und später dort
  weitermachen, wo du aufgehört hast.
- **Enter-Shortcut:** Enter prüft eine beantwortete Übung und geht
  weiter (umschaltbar in Einstellungen → Lernen).
- Deutlichere Zuordnungsübungen + Design-Token-Durchlauf.

## v1.64.0 - Onboarding-Überarbeitung

- **Schnellstart mit nur Name + Thema**; der Rest nimmt Vorgaben.
- Optionaler **Onboarding-Assistent** (eine Frage pro Bildschirm).
- Das **Assessment ist jetzt optional** ([Onboarding](user-guide/onboarding.md)).

## v1.63.0 - WCAG-AA-Theme-Presets

- **6 empfohlene Themes** (Catppuccin Latte/Mocha, Supabase,
  Graphite, Soft Pop, Amethyst Haze), rechnerisch AA-konform
  ([Theme-System](developer/themes.md)).
- Systematischer i18n-Audit; nutzerbezogener Dashboard-Filter.

## v1.62.0 - Backup-Integrität + Build-Provenienz

- Härtung der **Backup-Wiederherstellung** (Datentyp-Coercion,
  FK-Reihenfolge).
- About zeigt echte Build-Infos statt „unknown".

## v1.61.0 - Button-Konformität + Lektions-Resume

- App-weite shadcn-Button-Konformität.
- **Pausierte Lektion** setzt am exakten Schritt fort.
- Cross-Repo-Inhaltsvalidierung.

---

## Größere Stränge im Zeitraum

- **Mehrere Content-Repositories (EXP-023):** eigene Repos
  verbinden, mehrere verwalten, teilen per Link/QR, Trust-Stufen,
  empfohlene Repos, lokale Bewertungen
  ([Mehrere Content-Repositories](features/content-repos.md)).
- **Backup als vollständiger Snapshot** mit Cross-Identity-Import
  ([Backup und Wiederherstellung](features/backup.md)).

---

## Verwandte Seiten

- [Erste Schritte](user-guide/getting-started.md)
- [GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases) - vollständige Notizen
