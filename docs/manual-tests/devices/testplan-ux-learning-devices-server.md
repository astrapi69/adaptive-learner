# Testplan: Lernen — Geräte, Themes, Server, Avatar, Runner-Hülle, AI — PRIO 4

Neu hier? Lies erst [Vor dem ersten Testfall](../testplan-adaptive-learner.md#vor-dem-ersten-testfall).

- **PRIO**: 4 (enthält intern PRIO 5–11 für Geräte-spezifische und optionale Abschnitte)
- **Issues**: #3377, #3806, #3436, #3812, #3840, #1896, #2693, #1765, #1769, #2512, #2320-#2324, #1569, #1928, #2666, #3760, #3805, #3765, #3782, #1357, #1873, #2266, #2409, #3113, #3807, #3139, #3878, #3802, #3843, #3854, #3858, #2840, #2848, #2862, #2850, #3170, #3169, #3499, #3196, #3224, #2761, #2039, #2050, #2061, #2064, #2172, #2173, #2210, #2212, #2367, #2573, #3244, #3803, #4169, #4170, #4137
- **Stand**: offen
- **Zuletzt geprüft**: –

## 1. Voraussetzungen

| Was | Details |
|-----|---------|
| Gerät | iPhone (iOS PWA/Standalone), Android, Desktop (Windows/macOS/Linux) |
| Version | Aktueller develop-Stand bzw. aktuelle Release |
| KI-Schlüssel | Für PRIO 5 AI-Features: echter API-Key (Anthropic, OpenAI, Gemini, Perplexity) |
| Server-Modus | Für PRIO 8: Launcher-Binary v2.8.2 |
| Content | Sets mit Fehlern für adaptive/Endlos/Zufallsmodus, Sets mit Erweiterungsaufgaben |

## 2. Setup vor dem ersten Testfall

1. App öffnen.
2. Für AI-Tests: KI-Schlüssel in Einstellungen > KI konfigurieren.
3. Für Runner-Hülle-Tests: heruntergeladene Sets mit Fehlern und Erweiterungsaufgaben vorhanden.
4. Für Geräte-spezifische Tests: entsprechendes Gerät (iPhone, Android, Desktop).

## 3. Testfälle

### TS-0099 PRIO 5: AI FEATURES (braucht echten API-Key)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|---------|---------------------|----|----------------------------------|
| TC-0727 | Provider-Tabelle: Key eingeben → „Testen" → „Verbindung ok" | | | |
| TC-0728 | „Übungen generieren" bei theory-only: AI liefert Ergebnis | | | |
| TC-0729 | Qualität der generierten Exercises: sinnvoll? Typenvielfalt? | | | |
| TC-0730 | „Sitzung fortsetzen" nach Chat-Import: AI kennt den Kontext | | | |
| TC-0731 | Tutor-Chat (assistant-ui, #1126): tippen → senden (oder Enter), die Antwort streamt herein; die 7-Schritt-Cycle-Progress rückt vor; Vorlesen + Diktat funktionieren; das Fortsetzen einer regulären Sitzung zeigt den bisherigen Gesprächsverlauf | | | |
| TC-0927 | Tutor-Chat bei Verbindungsfehler (#3377, API-Modus): während eine Antwort streamt, das Backend stoppen (oder offline gehen) → unter der Antwort steht „Die Antwort konnte nicht geladen werden." mit „Erneut versuchen", dazu ein Fehler-Toast; Backend wieder starten, „Erneut versuchen" → die Antwort kommt, der Hinweis verschwindet. Eine laufende Antwort selbst abbrechen zeigt KEINEN Fehler. Eine reguläre Sitzung bei gestopptem Backend fortsetzen → statt der Begrüßung steht „Der bisherige Verlauf konnte nicht geladen werden. Es wurde nichts gelöscht." mit „Erneut versuchen"; nach dem Start des Backends lädt der Klick den Verlauf | | | |
| TC-0732 | Importierte Sitzung, erstes Öffnen: die KI beginnt von selbst mit der ersten Frage (kein User-Turn zuerst), der Chat startet leer | | | |
| TC-0984 | Importierte Sitzung neu laden, über „Sitzung fortsetzen" wieder öffnen und die Sitzungs-URL in einem zweiten Tab öffnen (#3806): jedes Mal steht der gespeicherte Verlauf da (die erste Frage der KI, davor keine Nutzer-Blase), und die KI fragt nicht erneut. Die Entwicklertools (Netzwerk) zeigen keine neue Chat-Anfrage: in der Browser-Version kein POST an den KI-Anbieter (z. B. api.anthropic.com/v1/messages), in der Desktop-App kein POST .../message/stream. Ein neuer Tab darf die Modellliste per GET laden; das ist keine Chat-Anfrage | | | |
| TC-0950 | Auto-Loop in der Browser-Version (#3436): im Pages-Build (Dexie) eine Sitzung bis Schritt 7 führen; unter dem Chat erscheint ein Hinweis mit Monitor-Symbol: in der Desktop-App beginnt danach automatisch ein neuer Zyklus, die Browser-Version kann das noch nicht. Vor Schritt 7 kein Hinweis; in der Desktop-App bei Schritt 7 kein Hinweis, dort startet der neue Zyklus | | | |
| TC-0733 | AI Content Validation: Report sinnvoll? Provider+Modell angezeigt? | | | |
| TC-0734 | Kein Button ohne Key führt zu Error-Toast (disabled + Tooltip) | | | |
| TC-0985 | Datenschutz-Hinweis vor dem Senden (#3812, #3840): der Hinweis unter der Kostenschätzung der KI-Inhaltsprüfung (`ai-validation-privacy`) und der im Qualitätsschritt beim Teilen (`content-ai-privacy`) nennen, was gesendet wird: die KI-Inhaltsprüfung die Karten des Sets (Kennung, Vorderseite, Rückseite, Notizen, als vollständige Liste), die Prüfung beim Teilen die Lektionen, die geteilt werden sollen (unter anderem Karten, Texte und Übungen), beide dazu Ausgangssprache, Zielsprache und Niveau des Sets, aber weder Profil noch Lernfortschritt; und dass der Anbieter außerdem unter anderem IP-Adresse und API-Schlüssel erhält (in jeder UI-Sprache mit „unter anderem" oder dessen Entsprechung, nie als vollständige Liste); der Hinweis beim Teilen nennt den Anbieter in beiden Sätzen mit seinem Namen aus den Einstellungen (z. B. „Anthropic Claude"), in jeder UI-Sprache, nie mit der internen ID („anthropic") und nie als `{provider}`; der Link „Datenschutzerklärung" öffnet die Datenschutzerklärung der Docs-Site in der UI-Sprache in einem neuen Tab (Deutsch ohne Präfix, Englisch unter `.../docs/en/legal/privacy/`) | | | |

### TS-0100 Stapel-Generierung „Übungen für alle Lektionen" (#1896)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0735 | Meine Inhalte → Meine Lektionen, Set in dem ALLE Lektionen bereits Übungen haben: Button „Übungen für alle Lektionen generieren" ist SOFORT deaktiviert, Tooltip „Alle Lektionen haben bereits Übungen." (kein Klick nötig, kein Info-Toast) | | | |
| TC-0736 | Set mit mindestens EINER Lektion ohne Übungen: Button aktiv, Kosten-Bestätigung → Fortschritt → Ergebnis-Toast wie bisher | | | |
| TC-0737 | Nach erfolgreichem Durchlauf (alle Lektionen fertig): Button wird ohne Reload deaktiviert | | | |

### TS-0101 „KI fragen"-Button in Lektionen (#2693)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0738 | Standardmäßig sichtbar: unter jedem Theorie-Block und jeder Übung erscheint der „KI fragen"-Button, auch ohne AI-Key (dann ausgegraut mit BYOK-Hinweis-Popover statt versteckt) | | | |
| TC-0739 | Einstellungen → Lernen → Interaktion → „'KI fragen'-Button anzeigen" ausschalten: der Button verschwindet in der laufenden Lektion (Theorie und Übungen), ohne Reload | | | |
| TC-0740 | Toggle wieder einschalten: Button erscheint sofort wieder | | | |
| TC-0741 | Der Toggle-Zustand bleibt nach einem Reload erhalten (localStorage) | | | |

### TS-0102 KI-Schlüssel-Tresor Import (#1765 / #1769)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0742 | Settings → KI → „Konfigurierte Provider" → „Importieren" springt zu Settings → Daten und scrollt den KeyVault-Import-Block sichtbar (#1765) | | | |
| TC-0743 | Import per „Datei wählen" ODER Einfügen des rohen Envelope-JSON in das Textfeld; Passphrase immer erforderlich | | | |
| TC-0744 | Kaputtes/unvollständiges JSON → Inline-Fehler (aria-live), Import bleibt deaktiviert | | | |
| TC-0745 | Nach erfolgreichem Import (Datei ODER Einfügen): Wechsel zu Settings → KI zeigt den Key SOFORT, ohne Reload (#1769) | | | |
| TC-0746 | Passphrase maskiert mit Reveal-Toggle; Key/Passphrase nie geloggt | | | |

### TS-0103 Cross-App-Tresor-Import (Topos → Adaptive Learner) (#2512)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0747 | Eine in Topos exportierte .alk-Datei (Format „topos-ai-keys") importiert ohne „Fremd-Datei"-Ablehnung; die Passphrase der DATEI wird abgefragt | | | |
| TC-0748 | Der Topos-Key unter „google" landet nach dem Import auf dem Provider „Gemini" (Settings → KI zeigt ihn dort) | | | |
| TC-0749 | Falsche Passphrase → Warnung, kein Key wird geschrieben | | | |
| TC-0750 | AL-Export unverändert: exportierte Datei trägt weiter das Format „adaptive-learner-keys" | | | |

### TS-0104 Perplexity-Provider (OpenAI-kompatibel, nur Server-Modus) (#2512)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0751 | Settings → KI: „Perplexity" erscheint in der Provider-Auswahl (nach Gemini) | | | |
| TC-0752 | Server-Modus (make dev): pplx--Key speichern, Modell-Picker zeigt die statische sonar-Liste (sonar, sonar-pro, sonar-reasoning) | | | |
| TC-0753 | Server-Modus: Session-Nachricht mit aktivem Perplexity liefert eine Antwort (Modell sonar-pro als Default) | | | |
| TC-0754 | Browser-Modus (Dexie/PWA): Perplexity ist sichtbar, aber als „nur Desktop" markiert (kein toter Menüpunkt, kein CORS-Fehler) | | | |

### TS-0105 PRIO 6: THEMES (subjektive Aesthetik)

> Für JEDES Theme einmal durchklicken:

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0755 | Light: lesbar, Kontraste | | | |
| TC-0756 | Dark: lesbar, App-Icon helle Variante | | | |
| TC-0757 | Ocean, Forest, Sepia, High-Contrast | | | |
| TC-0758 | Catppuccin Mocha, Soft Pop, Amethyst Haze | | | |
| TC-0759 | Buttons kontrastreich auf ALLEN Themes? | | | |
| TC-0760 | Dropdowns: opaker Hintergrund (nicht transparent)? | | | |
| TC-0761 | Share-Card: Theme-Tokens korrekt? | | | |

### PRIO 7: GERÄTE-SPEZIFISCH (nicht scriptbar)

#### TS-0106 iPhone Safari

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0762 | „Zum Home-Bildschirm" → App-Icon korrekt | | | |
| TC-0763 | PWA startet im Dexie-Modus | | | |
| TC-0764 | Safe-Area Insets respektiert | | | |
| TC-0765 | Mobile Nav = Hamburger-Drawer (Bottom Tab Bar wurde in #1512 entfernt); Drawer-Links 44px, schliesst nach Navigation | | | |
| TC-0766 | Tipp-Versatz auf dem iPhone (#1569, behoben mit #2984 + #3004, Ablesung 7 vom 2026-09-10): in einer Lektion ein Freitextfeld fokussieren, tippen, Tastatur schliessen, erneut ins Feld tippen, danach eine MC-Kachel tippen. Caret sitzt im Feld, jeder Tipp trifft das Element unter dem Finger. Bei Rückfall: Einstellungen > Diagnose & Support > „Tipp- und Viewport-Sonde" einschalten, den Fehltipp mit „Daneben!" markieren, „Werte kopieren" und das Protokoll ans wiedereröffnete Issue #1569. | | | |

#### TS-0107 Theorie-Vorlesen auf iOS: langer Text (#1928) - PFLICHT

> iOS Safari bricht eine ungestueckelte Sprachausgabe nach ~15 Sekunden ab. Seit #1928 wird ein Theorie-Block in Stücke zerlegt und als Warteschlange gesprochen. Gemessen: 617 von 621 Theorie-Läufen liegen über der Stueckgrenze, ein mittlerer Lauf hat 1551 Zeichen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0767 | Auf dem iPhone eine Lektion mit langem Theorie-Text öffnen, Vorlesen starten | | | |
| TC-0768 | Der Text wird **vollständig** vorgelesen und bricht nicht nach ~15 Sekunden ab | | | |
| TC-0769 | Beim mehrteiligen Theorie-Block schaltet die Lektion während des Vorlesens automatisch zum nächsten Schritt weiter (die Stueckelung darf die Position im Text nicht verfaelschen) | | | |
| TC-0770 | Zwischen den Stuecken entsteht kein hoerbares Stocken | | | |
| TC-0771 | Bekanntes Plattform-Limit, KEIN Fehler: Pause/Fortsetzen wirkt auf iOS Safari nicht (dort stoppt + startet die App neu) | | | |

#### TS-0108 Vorlesen läuft weiter, wenn der Bildschirm automatisch ausgeht (#2666) - PFLICHT

> Der Screen Wake Lock hält den Bildschirm während des Vorlesens wach, damit der Inaktivitäts-Timer des Geräts die Sprachausgabe nicht unterbricht (iOS Safari + mobile Chrome-Browser stoppen `speechSynthesis`, sobald der Bildschirm automatisch ausgeht).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0772 | Auf dem iPhone (Safari) eine Lektion öffnen, Vorlesen starten und das Gerät NICHT berühren | | | |
| TC-0773 | Bis kurz vor den normalen Sperr-Timeout des Geräts warten (Handy liegen lassen): der Bildschirm bleibt an, solange vorgelesen wird | | | |
| TC-0774 | Das Vorlesen läuft ununterbrochen bis zum Ende des Textes weiter | | | |
| TC-0775 | Mit ausgeschalteter Einstellung „Bildschirm in Lektionen anlassen" (Einstellungen > Lernen > Interaktion): nach „Stop" bzw. Ende des Vorlesens darf der Bildschirm wieder normal automatisch ausgehen (Wake Lock wird freigegeben) | | | |
| TC-0920 | Stilles Lesen (#3358): Einstellung an (Standard), einen Theorieschritt lesen, ohne das Gerät zu berühren und ohne Vorlesen: der Bildschirm bleibt über den Sperr-Timeout hinaus an | | | |
| TC-0921 | In der Zusammenfassung der Lektion (#3358) darf der Bildschirm wieder automatisch ausgehen; ebenso mit ausgeschalteter Einstellung | | | |
| TC-0922 | App-Wechsel während des Vorlesens (#3358): kurz in eine andere App wechseln und zurückkommen, dann das Gerät liegen lassen: der Bildschirm bleibt weiter an | | | |
| TC-0776 | Gleicher Ablauf auf einem Android-Gerät (Chrome) | | | |
| TC-0777 | Bekanntes Plattform-Limit, KEIN Fehler: ein manuelles Drücken des Sperr-/Power-Buttons schaltet den Bildschirm trotzdem sofort aus und stoppt die Wiedergabe - das kann keine Web-API verhindern | | | |

#### TS-0132 Vorlesen für diese Lektion beenden (#3760)

> Das X im Vorlese-Player beendet das Vorlesen für die laufende Lektion. Die
> gespeicherte Einstellung "Automatisch vorlesen" bleibt unberührt; dauerhaft
> abschalten geht nur über den Schalter in den Lektionsoptionen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0956 | Lektion öffnen, in den Lektionsoptionen „Automatisch vorlesen" einschalten: der Player erscheint unten, rechts steht ein X („Vorlesen beenden"), kein separater Stopp-Knopf | | | |
| TC-0957 | X antippen: die Wiedergabe endet, der Player verschwindet, der Schalter „Automatisch vorlesen" steht in dieser Lektion auf aus | | | |
| TC-0958 | „Weiter" zum nächsten Schritt: es wird nichts vorgelesen, der Player bleibt weg | | | |
| TC-0961 | Eine andere Lektion öffnen: sie wird wieder automatisch vorgelesen, der Schalter steht auf an | | | |
| TC-0960 | Dort erneut X antippen, dann den Schalter in den Lektionsoptionen wieder einschalten: der aktuelle Schritt wird sofort vorgelesen, der Player erscheint wieder | | | |
| TC-0962 | Den Schalter in den Lektionsoptionen ausschalten und eine andere Lektion öffnen: „Automatisch vorlesen" bleibt aus | | | |

#### TS-0139 Vorlesen nimmt eine Stimme des Geräts (#3805)

> Eine Online-Stimme (in Chrome die „Google ..."-Stimmen) schickt den vorgelesenen Text an ihren Anbieter. Mit „Standard (auto)" nimmt die App eine Stimme des Geräts, sobald es eine für die Sprache gibt; eine selbst gewählte Stimme gilt immer. In den ersten Augenblicken nach dem Laden einer Seite kann ein Tipp noch mit einer Online-Stimme lesen, weil das Gerät seine eigenen Stimmen dann noch nicht bereitgestellt hat; so steht es auch in der Datenschutzerklärung.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0995 | Windows oder macOS, Chrome: Einstellungen > Lernen > Vorlesen und Diktieren > Stimme auf „Standard (auto)", eine deutsche Lektion öffnen und den Theorieschritt mit dem Vorlese-Knopf, mit der Taste R, mit „Alle vorlesen" und mit eingeschaltetem „Automatisch vorlesen" vorlesen lassen: es liest eine Systemstimme (zum Vergleich in der Liste kurz „Google Deutsch" wählen: die beiden klingen hörbar verschieden) | | | |
| TC-0996 | „Automatisch vorlesen" eingeschaltet: Browser ganz schließen, neu öffnen, die Lektion direkt vom Dashboard aus öffnen, ohne vorher die Einstellungen zu besuchen: schon den ersten Schritt liest die Systemstimme, nicht „Google Deutsch", und R liest danach ebenso mit ihr | | | |
| TC-0997 | In der Liste „Google Deutsch" wählen: Knopf, Taste R und „Alle vorlesen" lesen mit „Google Deutsch" (die eigene Wahl gilt, auch für eine Online-Stimme) | | | |
| TC-0998 | Chrome unter Linux (bietet von sich aus nur Online-Stimmen an): mit „Standard (auto)" liest die App weiterhin vor, dann mit „Google Deutsch" | | | |

#### TS-0145 Vorlesen ohne Stimme für die Sprache (#4169, #4170)

> Die in den Einstellungen gewählte Stimme liest nur Texte ihrer eigenen Sprache. Bietet das Gerät für die Sprache, die vorgelesen würde, keine Stimme an, sind „Alle vorlesen" und die Vorlese-Knöpfe ausgegraut; ihr Tooltip und der Hinweis in der Vorleseleiste nennen den Grund.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1042 | Einstellungen > Lernen > Vorlesen und Diktieren: eine deutsche Stimme wählen, dann eine englische Lektion öffnen und den Theorieschritt mit dem Vorlese-Knopf vorlesen lassen: es liest eine englische Stimme, nicht die gewählte deutsche | | | |
| TC-1043 | Eine Lektion in einer Sprache öffnen, für die das Gerät keine Stimme hat (zum Beispiel Griechisch unter Windows ohne griechisches Sprachpaket): der Vorlese-Knopf des Theorieschritts, die Vorlese-Knöpfe in den Übungen und „Alle vorlesen" sind ausgegraut, ihr Tooltip nennt „Keine Stimme für el verfügbar", und der Hinweis in der Vorleseleiste steht schon vor dem ersten Vorlesen da | | | |

#### TS-0133 Hinweis „Als App installieren" als Karte im Dashboard (#3765)

> Auf dem iPhone in Safari (nicht vom Home-Bildschirm geöffnet) erscheint der Hinweis als schliessbare Karte oben im Dashboard, nicht mehr als feste Leiste am unteren Bildschirmrand.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0964 | Neues Profil auf dem iPhone in Safari: Startseite, Onboarding und Assessment zeigen keinen Installationshinweis; „Nächste Frage" und „Später fortsetzen" sind ohne Umweg antippbar | | | |
| TC-0965 | Im Dashboard steht die Karte „Als App installieren" oben im Seitenfluss und scrollt mit; „Lernpfad" und „Lektion erstellen" bleiben antippbar | | | |
| TC-0966 | Inhalte (letztes „Herunterladen") und Einstellungen > Lernen („Fortschritt zurücksetzen") sind bis zum Seitenende antippbar | | | |
| TC-0967 | Karte schliessen: sie kommt auch nach einem Neuladen nicht wieder; die Anleitung in Einstellungen bleibt erreichbar | | | |

#### TS-0134 Banner „Zum Startbildschirm hinzufügen" als Karte im Dashboard (#3782)

> In Chrome auf Android oder am Desktop (nicht installiert) erscheint der Banner als Karte oben im Dashboard, nicht mehr als feste Leiste unten auf jeder Seite.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0968 | Neues Profil in Chrome auf Android: Startseite, Onboarding und Assessment zeigen keinen Banner; „Nächste Frage" und „Später fortsetzen" sind ohne Umweg antippbar | | | |
| TC-0969 | Im Dashboard steht die Karte „Zum Startbildschirm hinzufügen" oben im Seitenfluss, auch wenn die App erst später dorthin gewechselt ist; „Lernpfad" und „Lektion erstellen" bleiben antippbar | | | |
| TC-0970 | Einstellungen > Lernen („Fortschritt zurücksetzen") ist bis zum Seitenende antippbar, am Telefon und am Desktop | | | |
| TC-0971 | „Nicht jetzt": die Karte kommt nach einem Neuladen nicht wieder (erst nach 7 Tagen); „Installieren" öffnet den Installationsdialog des Browsers | | | |

#### TS-0109 App-Update als installierte iOS-PWA (#1357 / #1873) - PFLICHT

> Der einzige Pfad, den kein Test abdeckt: auf iOS/WKWebView aktiviert ein neuer Service Worker sich oft NICHT durch skipWaiting + Reload, sondern erst nach vollständigem Schliessen und Neuöffnen der App.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0778 | PWA auf dem Home-Bildschirm installieren, Build-Hash unter Einstellungen > Über notieren | | | |
| TC-0779 | Neuen Build deployen, App aus dem Hintergrund zurückholen (nicht neu starten): Update-Banner erscheint | | | |
| TC-0780 | Banner zeigt ZUSÄTZLICH den Hinweis „Schliesse die App und öffne sie neu" - dieser Hinweis darf auf iOS-Standalone nie fehlen | | | |
| TC-0781 | „Aktualisieren" tippen: Banner verschwindet und kommt auch nach Reload NICHT wieder (Accept-Unterdrückung) | | | |
| TC-0782 | App vollständig schliessen und neu öffnen: Build-Hash unter Über ist der neue | | | |
| TC-0783 | Auf einem NICHT-iOS-Gerät (Android/Desktop) denselben Ablauf: der Neustart-Hinweis darf dort NICHT erscheinen | | | |

#### TS-0110 „Was ist neu"-Hinweisfenster bleibt schließbar (#2266)

> Das "Was ist neu"-Fenster des Update-Banners im Desktop-/API-Modus
> (`DesktopUpdateHost`) darf die Nutzerin nie einsperren, egal wie hoch die
> Release- und Installationshinweise sind. Die Sichthöhe ist bei einem
> kurzen Fenster am kritischsten, deshalb die iOS-Standalone- bzw.
> Hochformat-Situation ausdrücklich prüfen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0784 | Im API-/Desktop-Modus mit verfügbarem Update im Banner „Was ist neu?" öffnen - das Fenster erscheint mit Titel, scrollbarem Inhalt und einem stets sichtbaren X in der Kopfzeile | | | |
| TC-0785 | Lange Hinweise: der Inhalt scrollt; das X in der Kopfzeile und der „Schließen"-Knopf in der Fußzeile bleiben erreichbar (die Hinweise schieben die Aktionen nie aus dem Bild) | | | |
| TC-0786 | Auf vier Wegen schließen, jeder wirkt: das X in der Kopfzeile, der „Schließen"-Knopf, die Escape-Taste und ein Klick auf den Hintergrund außerhalb der Karte | | | |
| TC-0787 | Ein Klick INNERHALB der Karte schließt sie NICHT | | | |
| TC-0788 | Kurzes Fenster / iOS-Standalone: das Fenster auf Hochformat-Höhe verkleinern (oder eine installierte iOS-Standalone-Ansicht) - das X bleibt fest in der Kopfzeile, während die Hinweise scrollen; das Fenster ist weiter über X, Escape und einen Hintergrund-Tipp schließbar. Mit eingeblendeter Bildschirmtastatur wiederholen | | | |
| TC-0789 | Tastatur/Screenreader: der Fokus wandert beim Öffnen in das Fenster, Tab bleibt darin, und der Fokus kehrt beim Schließen zum „Was ist neu?"-Knopf zurück (keine Axe-Regression) | | | |

### TS-0111 Android Chrome

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0790 | „App installieren" → Maskable Icon nicht abgeschnitten | | | |
| TC-0791 | PWA funktioniert, Dexie-Modus | | | |

### TS-0112 Desktop PWA

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0792 | Install-Prompt → App startet standalone | | | |
| TC-0793 | Dexie-Modus (NICHT API-Modus, keine 404) | | | |

### TS-0113 PRIO 8: SERVER-MODUS (via Launcher)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0794 | Set herunterladen → in „Meine Inhalte" sichtbar (kein Cache-Problem) | | | |
| TC-0795 | Backup-Import: kein HTTP 413 | | | |
| TC-0796 | Lektion durchspielen: keine workbox Fehler in der Konsole | | | |
| TC-0797 | Port wechseln → App erreichbar auf neuem Port | | | |

### TS-0114 PRIO 9: LANDESEITE (statisch, #2409)

> Die Landeseite unter `/start/` (DE) und `/start/en/` (EN) ist echtes statisches HTML im Pages-Artefakt - kein React, kein Nachladen. Sie trägt bewusst keine Zahlen, die veralten könnten.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0798 | `astrapi69.github.io/adaptive-learner/start/` lädt; Kernsatz „Eine App, die sich dir anpasst, nicht umgekehrt." als Überschrift sichtbar. | | | |
| TC-0799 | „App im Browser öffnen" führt zur App; „Launcher herunterladen" führt zur Release-Seite. | | | |
| TC-0800 | Sprachwechsel: „English" oben rechts führt auf `/start/en/`, dort führt „Deutsch" zurück. | | | |
| TC-0801 | Verweise unten (Dokumentation, Repository, Lerninhalte) funktionieren. | | | |
| TC-0802 | Fußzeile (#3113): „Impressum" führt auf `astrapi69.github.io/adaptive-learner/docs/legal/imprint/`, „Datenschutz" auf `astrapi69.github.io/adaptive-learner/docs/legal/privacy/`; auf `/start/en/` heißen sie „Legal notice" / „Privacy policy" und führen auf `astrapi69.github.io/adaptive-learner/docs/en/legal/…`. | | | |
| TC-0803 | Dunkles System-Theme: Seite folgt (prefers-color-scheme), Text lesbar. | | | |
| TC-0804 | Mobil (schmales Fenster): einspaltig, kein horizontales Scrollen. | | | |

#### TS-0115 Rechtstexte in der App erreichbar (#3113)

> Impressum und Datenschutzerklärung liegen als Hilfeseiten auf der Docs-Site (`astrapi69.github.io/adaptive-learner/docs/legal/imprint/`, `astrapi69.github.io/adaptive-learner/docs/legal/privacy/`; andere Sprachen unter `astrapi69.github.io/adaptive-learner/docs/<lang>/legal/…`; UI-Sprachen ohne eigene Docs-Fassung (hi, id, ko) landen auf der englischen).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0805 | App-Startseite `/` (ohne angemeldeten Lernenden): unter „Dokumentation lesen" stehen „Impressum · Datenschutzerklärung" (`landing-imprint-link`, `landing-privacy-link`); beide öffnen die Docs-Seite in einem neuen Tab, in der aktiven UI-Sprache (Deutsch ohne Präfix, Englisch unter `astrapi69.github.io/adaptive-learner/docs/en/`). | | | |
| TC-0806 | Einstellungen → Über → Karte „Lizenz & Ressourcen": zwei neue Zeilen „Impressum" und „Datenschutzerklärung" (`about-imprint-link`, `about-privacy-link`), gleiche Ziele, neuer Tab. | | | |
| TC-0807 | Docs-Site (#3807, #3139): Abschnitt „Rechtliches" mit beiden Seiten in der Navigation jeder Sprache; das Impressum nennt Name, Anschrift und die E-Mail asteri.raptis@gmail.com (#3878), die Datenschutzerklärung dieselbe Adresse und oben ihr Datum; sie redet in jeder Sprache förmlich an, und jede Fassung außer der englischen sagt unter dem Datum, dass sie als Rechtstext förmlich anredet; de, es, el und ja fügen hinzu, dass App und übrige Hilfe duzen (fr, pt und tr nicht, dort mischen sie die Anrede). Geltungsbereich: App, öffentliche Vorschau `astrapi69.github.io/adaptive-learner-content-test` und Docs-Seiten, dazu ein Satz zu selbst installierten Kopien (Update-Prüfung bei `api.github.com`). „Das Wichtigste in Kürze" listet, wann Daten das Gerät verlassen; je ein Abschnitt für Hosting, Laden von Lerninhalten (mit den automatischen Prüfungen), GitHub-Funktionen mit eigenem Zugangstoken, Fehlerberichte, KI-Funktionen mit eigenem Schlüssel (`api.anthropic.com`, `api.openai.com`, `generativelanguage.googleapis.com`, je mit Empfänger und Anschrift), Spracheingabe, Vorlesen, Teilen-Schaltflächen (Facebook, LinkedIn, X, WhatsApp), externe Links, Speicherung auf dem Gerät (mit sessionStorage, Cache Storage und dem Farbschema der Docs), E-Mail-Kontakt und Rechte; keine Aussage mehr zu YouTube-Vorschaubildern. Jede Sprachfassung hat dieselben Abschnitte in derselben Reihenfolge. | | | |
| TC-0808 | Teilen-Vorschau (z. B. in einem Messenger): Titel, Beschreibung und Bild erscheinen (Open-Graph-Daten der Landeseite, nicht der App). | | | |

#### TS-0137 Docs-Site lädt nichts von Dritten (#3802)

> Keine Seite der Docs-Site lädt von sich aus etwas von einem anderen Host als `astrapi69.github.io`: keine Webschrift, kein Skript, kein Bild, keine API-Abfrage. Prüfen auf der veröffentlichten Seite nach dem Release, mit den Entwicklerwerkzeugen des Browsers (Netzwerk, Cache deaktiviert).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0986 | `astrapi69.github.io/adaptive-learner/docs/`, die Datenschutzerklärung, eine englische und eine japanische Seite aufrufen und eine Suche ausführen (z. B. „Backup"): jede Anfrage geht an `astrapi69.github.io`, keine an `fonts.googleapis.com`, `fonts.gstatic.com`, `api.github.com` oder `unpkg.com`. | | | |
| TC-0987 | Kopfzeile: der Verweis „astrapi69/adaptive-learner" mit GitHub-Symbol steht da und öffnet das Repository auf GitHub; Version, Sterne und Forks erscheinen nicht mehr. Der Stift oben rechts auf einer Seite öffnet ihre Quelldatei auf GitHub. | | | |
| TC-0988 | Text und Code erscheinen in der Systemschrift des Geräts (nicht Roboto); in einem schmalen Fenster kein horizontales Scrollen, die Navigation öffnet sich über das Menü. | | | |
| TC-0999 | Ein Wort suchen (z. B. „Backup") und einen Treffer öffnen (#3843): die Adresszeile zeigt die Seite ohne `?h=`, keine Anfrage enthält die Suchbegriffe; die Treffer sind auf der Seite nicht mehr hervorgehoben. | | | |

### TS-0138 Inhalte laden nichts von fremden Servern (#3803)

> Vorbereitung: eine Lektion als `.json` über Meine Inhalte → "Lektion importieren" einspielen, deren `resources` einen Eintrag vom Typ `youtube` mit einer `youtube.com/watch?v=`-Adresse tragen und deren Theorie-Schritt ein Bild `![Skizze](https://example.com/skizze.png)` enthält. In den Entwicklerwerkzeugen den Netzwerk-Reiter offen lassen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0989 | Lektion bis zur Zusammenfassung spielen: die Video-Karte unter "Vertiefe das Thema" zeigt ein Video-Symbol statt eines Vorschaubilds, und das Netzwerk zeigt keine Anfrage an `img.youtube.com`. Ein Klick auf die Karte öffnet das Video auf YouTube in einem neuen Tab | | | |
| TC-0990 | Theorie-Schritt: das Bild erscheint als Link mit Bild-Symbol und dem Text "Skizze", nicht als Bild; das Netzwerk zeigt keine Anfrage an `example.com`, bis der Link angeklickt wird (neuer Tab). Dasselbe gilt für ein Bild in einer Erklärung nach einer Übung und in einer KI-Antwort im Sitzungs-Chat | | | |
| TC-0991 | Im Texteditor (z. B. Sitzung bewerten → Notiz) ein Bild von einer Webseite hineinkopieren: es wird nicht geladen, das Netzwerk zeigt keine Anfrage an den fremden Server | | | |
| TC-0992 | Lektion erstellen, Hotspot-Übung: unter "Erweitert: Asset-Pfad verwenden" die Adresse `https://example.com/karte.png` eintragen. Statt des Bildes und der Zeichenfläche erscheint ein Link mit Bild-Symbol und dem Text "Stimulus-Bild"; das Netzwerk zeigt keine Anfrage an `example.com`, bis der Link angeklickt wird. Ein hochgeladenes Bild zeigt die Zeichenfläche wie bisher | | | |
| TC-0993 | Ein Set mit eigenen Bildern (Bildauswahl-Übung mit Bildern aus `assets/`) zeigt seine Bilder wie bisher | | | |
| TC-0994 | GitHub-Pages-Version im normalen Gebrauch: die Konsole zeigt keine Content-Security-Policy-Meldung, Inhalte laden aus den Repositories, KI-Antworten mit eigenem Schlüssel kommen an, und nach einem Neuladen ohne Netz startet die App weiterhin (Service Worker) | | | |

### TS-0140 LAN-Synchronisation trägt keine API-Schlüssel (#3854)

> Vorbereitung: Desktop-App im lokalen Netz mit einem gespeicherten Anthropic-Schlüssel; Browser-Version mit einem anderen gespeicherten Anthropic-Schlüssel, über Einstellungen > Synchronisation mit der Desktop-App gekoppelt. Im Browser die Entwicklerwerkzeuge mit dem Netzwerk-Reiter offen.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-1000 | "Jetzt synchronisieren" drücken: keine Anfrage an `/api/sync/push` oder `/api/sync/pull` und keine Antwort darauf enthält einen der beiden Schlüssel oder ein Feld `api_key_`, und keine Anfrage pusht die Tabelle `api_key_backups` oder fragt sie an | | | |
| TC-1001 | Nach dem Sync antwortet die KI im Browser weiterhin mit dem Browser-Schlüssel und in der Desktop-App weiterhin mit deren Schlüssel; Einstellungen > KI zeigt auf beiden Geräten den eigenen Schlüssel | | | |
| TC-1002 | Auf beiden Geräten das Profilbild ändern, dann synchronisieren: der Konfliktdialog erscheint, beide Fassungen des Eintrags enthalten kein Feld `api_key_`, und "Intelligentes Zusammenführen (KI)" schickt dem KI-Anbieter keinen Schlüssel (Netzwerk-Reiter: Anfrage an den Anbieter) | | | |

### TS-0142 Der Sync-Bereich sagt, was heute geht (#3858)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-1012 | Desktop-App (Speichermodus Server), Einstellungen > Daten > Synchronisation: die Beschreibung des Bereichs endet auf "in Vorbereitung"; "Kopplungscode erzeugen" ist deaktiviert, darüber steht der Grund ("Die Kopplung ist in Vorbereitung: Noch kann kein Gerät einen Kopplungscode einlösen."), derselbe Text erscheint als Tooltip des Knopfs; Host und Port lassen sich nicht ändern; es erscheint kein QR-Code | | | |
| TC-1013 | Browser-Modus (GitHub Pages / Dexie), derselbe Bereich: die Überschrift "Sync" bleibt sichtbar, darunter steht "Sync ist noch nicht verfügbar."; kein Verweis auf die Desktop-App | | | |

### TS-0116 PRIO 10: Selektiver Datenexport - Sprachaufnahmen-Kategorie (#2840)

> Ort: Einstellungen > Daten > "Ausgewählte Daten exportieren".

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0809 | Gruppe „Medien" mit Kategorie „Sprachaufnahmen" ist sichtbar, standardmäßig NICHT angehakt (im Gegensatz zu Lernprojekte/Curricula/Fortschritt/Fächer, die vorausgewählt sind) | | | |
| TC-0810 | Ohne Anhaken: exportierte Datei enthält KEINE `speech_recordings`-Zeilen, auch wenn welche vorhanden sind | | | |
| TC-0811 | Anhaken + Export: die Datei enthält die `speech_recordings`-Zeilen des Nutzers | | | |
| TC-1039 | Ein Backup zurückspielen, nachdem nach dem Backup eine Einstellung (z. B. das Theme) geändert wurde: die Einstellung kehrt auf den im Backup gespeicherten Wert zurück | | | |
| TC-1040 | Ein Backup von einem anderen Gerät zurückspielen, auf dem Entwicklermodus und Diagnose-Protokoll aktiv waren: dieses Gerät behält sein eigenes Diagnose-Protokoll und seinen Schalter (das Protokoll des Backups steht nur in der Datei) | | | |
| TC-1041 | Die Datei von Einstellungen > Daten > „Vollständiges Backup" und die Datei von „Backup erstellen" enthalten dieselben Blöcke: beide enthalten `local_storage`, `plugin_settings` und `ai_validation_results` | | | |

### TS-0117 PRIO 11: Preset-Avatar-Galerie (#2848)

> Ort: Einstellungen > Allgemein > Profil, unter dem Foto-Upload.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0812 | Zeile „Oder wähle eine Figur" mit 8 Figuren sichtbar (Funke, Roboter, Stern, Katze, Eule, Geist, Blitz, Herz), jede mit sprechendem Tooltip/Screenreader-Namen | | | |
| TC-0813 | Figur antippen: Erfolgs-Toast, Vorschau oben und der Avatar in der Kopfleiste zeigen die Figur sofort (ohne Reload) | | | |
| TC-0814 | Gewählte Figur ist markiert (Rahmen); eine andere wählen verschiebt die Markierung | | | |
| TC-0815 | Foto hochladen ersetzt die Figur; danach ist KEINE Figur mehr markiert; Figur wählen über einem Foto fragt erst nach (siehe Foto-Zwischenspeicher unten) | | | |
| TC-0816 | „Entfernen" löscht den Avatar; die Kopfleiste fällt auf die Initialen zurück | | | |
| TC-0817 | Backup-Round-trip: Figur wählen, Export (`.alb`), Daten löschen, Import → die Figur ist wieder gesetzt | | | |
| TC-0818 | Beide Speicher-Modi (Server + Browser) verhalten sich identisch | | | |

#### TS-0118 Foto-Zwischenspeicher beim Figuren-Wechsel (#2862)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0819 | Foto hochladen und zuschneiden, dann eine Figur antippen: ein Bestätigungsdialog erscheint („Foto ersetzen?"); Abbrechen lässt Foto und Auswahl unverändert | | | |
| TC-0820 | Bestätigen („Figur verwenden"): die Figur ist aktiv und unter der Galerie erscheint der Knopf „Foto wiederherstellen" | | | |
| TC-0821 | „Foto wiederherstellen": das Foto ist zurück (Vorschau + Kopfleiste), der Knopf verschwindet | | | |
| TC-0822 | Figur-zu-Figur-Wechsel: KEIN Dialog (nur ein echtes Foto wird geschützt) | | | |
| TC-0823 | Nach Figur-Wahl ein NEUES Foto hochladen: der alte Zwischenspeicher ist geleert (kein Wiederherstellen-Knopf mit veraltetem Foto) | | | |
| TC-0824 | Backup-Round-trip: mit gefülltem Zwischenspeicher Export → Wipe → Import; „Foto wiederherstellen" funktioniert weiterhin (beide Speicher-Modi) | | | |

#### TS-0119 Avatar-Rahmen (#2850)

> Ort: Einstellungen > Allgemein > Profil, unter der Figuren-Galerie.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0825 | Zeile „Avatar-Rahmen" mit 7 Optionen (Ohne, Bronze, Silber, Gold, Flamme, Stern, Akzent); gesperrte zeigen ein Schloss und die Bedingung („Ab Level 5", „Benötigt das 3-Tage-Serien-Abzeichen") | | | |
| TC-0826 | Level-Freischaltung: mit ausreichendem Level ist der Rahmen wählbar; Auswahl legt den Ring sofort um die Vorschau UND den Avatar in der Kopfleiste (ohne Reload) | | | |
| TC-0827 | XP-Kauf (Stern 150 / Akzent 300): Kauf-Knopf zeigt den Preis, erster Klick „Bestätigen", zweiter Klick zieht die XP ab (Kopfleisten-XP aktualisiert live), der Rahmen ist danach dauerhaft freigeschaltet und gewählt | | | |
| TC-0828 | Zu wenig XP: der Kauf-Knopf ist deaktiviert, kein Abzug möglich | | | |
| TC-0829 | Badge-Rahmen (Flamme): erst nach verdientem 3-Tage-Streak-Abzeichen wählbar | | | |
| TC-0830 | Rahmen wirkt auf Foto-Avatare UND Preset-Figuren gleichermaßen; „Ohne" entfernt den Ring | | | |
| TC-0831 | Backup-Round-trip: Rahmen wählen + einen kaufen, Export (`.alb`), Daten löschen, Import → Auswahl und Kauf sind wieder da | | | |
| TC-0832 | Beide Speicher-Modi verhalten sich identisch (XP-Abzug inklusive) | | | |
| TC-0951 | Besitz folgt dem Kauf, nicht dem Browser (#3445, API-Modus): Rahmen Stern kaufen, dann denselben Nutzer in einem zweiten Browser (oder nach dem Löschen der Website-Daten) öffnen und Einstellungen > Allgemein > Profil aufrufen: Stern ist freigeschaltet und wählbar, die XP sind nur einmal abgezogen. Dasselbe für die Maskottchen-Variante Gold und ein Arcade-Spiel | | | |
| TC-0952 | Käufe von vor #3445: ein vor dem Update gekaufter Rahmen bleibt nach dem Update freigeschaltet, die XP ändern sich beim ersten Öffnen der Galerie nicht, und danach ist er auch in einem zweiten Browser freigeschaltet | | | |

### TS-0120 Wiederholung: nur Fehler, keine Endlosrunde (#3170)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0833 | Eine Lektion OHNE Fehler durchspielen: der Lernpfad zeigt für das Set und die Lektion KEIN „Fehler trainieren (N)", der Kopfzeilen-Badge „N fällig" und die Dashboard-Karte „Fällig zur Wiederholung" zählen diese Elemente nicht mit; `/review/<set>` meldet „Alles erledigt" | | | |
| TC-0834 | Eine Lektion mit einigen Fehlern durchspielen: „Fehler trainieren (N)" zählt genau die falsch beantworteten Elemente (N), nicht alle gespielten; nie-falsche Elemente erscheinen in der Wiederholungssitzung nicht | | | |
| TC-0835 | Wiederholungssitzung mit mehr fälligen Elementen als „Fragen pro Wiederholung": Untertitel „{gezeigt} von {fällig} Element(en)"; nach der Runde „Noch N fällig. Weitermachen?" nennt GENAU die noch nicht gespielten Elemente; „Weitere Runde" zeigt nur diese; danach ist Schluss („Alles erledigt"), kein „Weitere Runde" mehr, keine Endlosrunde | | | |
| TC-0836 | Eine Zuordnungsübung, die mehrere fällige Elemente abdeckt (nur EINE Frage im Ablauf): der Untertitel zählt die abgedeckten ELEMENTE (also z. B. „3 Element(e)", nicht „1 von 3"), die Zusammenfassung „N von N korrigiert" rechnet auf derselben Basis, und nach der Runde bleibt nichts als „Noch N fällig" zurück | | | |
| TC-0837 | Einstellungen > Lernen > Wiederholung: der neue Schalter „Auch fehlerfreie Elemente wiederholen" steht unter „Fragen pro Wiederholung", ist standardmäßig AUS und überlebt einen Reload | | | |
| TC-0838 | Schalter EIN: nie-falsche Elemente kommen wieder nach 3 bzw. 7 Tagen in die Wiederholung (Badge, Dashboard-Karte, Sitzung). Enthält die Sitzung solche Elemente, sagt die Zusammenfassung „N von N gefestigt" mit der neutralen Trend-Zeile (kein „korrigiert", keine „Schwachstellen"); „Fehler trainieren (N)" zählt weiterhin nur Fehler | | | |
| TC-0839 | Lernpfad-Status: eine fehlerfrei gespielte Lektion gilt bei AUS als gemeistert (beide Richtungen, SRS-Status „gemeistert", nicht ewig „fällig"); bei EIN gilt wieder die Drei-in-Folge-Regel | | | |
| TC-0840 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0121 Wiederholungssitzung auf der Runner-Hülle (EXP-052 Scheibe 1, #3169)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0841 | `/review/<set>` mit fälligen Elementen öffnen: Kopf mit „Zurück zum Dashboard", Titel „Wiederholungssitzung" und dem Element-Untertitel; darunter der Fortschrittsbalken „Schritt 1 von N"; der Fuß sieht aus wie in einer Lektion (Chevron-Pfeil „Zurück" links, „Prüfen" mit Haken rechts), keine Pause, keine Optionen-Leiste | | | |
| TC-0842 | „Zurück" ist auf dem ersten Schritt deaktiviert; nach „Weiter" führt es einen Schritt zurück im selben Durchlauf (nicht zum Dashboard) | | | |
| TC-0923 | Wiederholung aus einer Lektion (#3499): eine Lektion abschließen, in der Zusammenfassung „Wiederholung" (Karte „Nächster Schritt" oder „Fehler üben") starten und die Runde beenden: der Endbildschirm bietet „Zurück zur Lektion" neben „Zurück zum Dashboard", und der Knopf führt zu genau dieser Lektion; auch nach einem Neuladen der Seite. Über das Dashboard gestartet: nur „Zurück zum Dashboard" | | | |
| TC-1038 | Theorie in der Wiederholung (#4137): auf einem Schritt, dessen Herkunftslektion vor der Aufgabe einen Theorieteil hat, steht „Theorie nochmal lesen" (bei „Paare verbinden" in der oberen Knopfzeile neben „Wie funktioniert das?"); der Knopf öffnet einen Dialog mit dem Titel der Herkunftslektion und ihrer Theorie; Schließen (X oder Escape) führt zurück zum selben Schritt, eine schon begonnene Eingabe bleibt stehen, Zähler und Fortschritt ändern sich nicht. Ohne Theorie in der Herkunftslektion erscheint kein Knopf | | | |
| TC-0843 | Enter in einer Lückentext-Antwort: erster Enter prüft, zweiter Enter geht weiter; ohne Antwort tut Enter nichts; mit ausgeschaltetem Enter-Kürzel (Einstellungen > Lernen) tut Enter nichts | | | |
| TC-0844 | Am Telefon nach „Weiter" (oder Enter): die Ansicht springt an den Anfang des neuen Schritts (Kopf schiebt sich weg, Balken und Aufgabe sind sichtbar, kein abgeschnittener Anfang); Gerät drehen: die Aufgabe und der Fuß liegen wieder im Sichtfeld | | | |
| TC-0845 | Zurück auf einen bereits beantworteten Schritt: die Antwort ist gesperrt (Lösung sichtbar, keine Eingabe), der Fuß zeigt „Weiter" statt „Prüfen", Enter geht weiter statt zu prüfen; in Statistik / Fehler trainieren zählt das Element danach GENAU EINMAL für diese Runde (kein zweiter Versuch durch erneutes Beantworten) | | | |
| TC-0846 | Zurück auf einen NOCH NICHT beantworteten Schritt (z. B. nach einem Sprung nach vorn und wieder zurück): der Schritt bleibt beantwortbar, „Prüfen" ist da | | | |
| TC-0847 | Hinweise aus einem früheren Durchlauf zählen nicht (#3196): in einer Lektion einen Tipp aufdecken, dann `/review/<set>` öffnen und dasselbe Element ohne Tipp beantworten: in der Statistik ist der Versuch NICHT als „mit Tipp" markiert; ein Tipp, der IN der Sitzung aufgedeckt wird, zählt weiterhin; „Weitere Runde" beginnt wieder ohne Tipp-Merker | | | |
| TC-0848 | Zusammenfassung: unverändert (Auswertung, SRS-Hinweis, „Weitere Runde" bei Rest, Wiederkomm-Zeile); der Fuß zeigt dort nur „Zurück" (Rückblick auf den letzten, gesperrten Schritt) | | | |
| TC-0849 | Ladezustand, „Alles erledigt", „Set nicht heruntergeladen" und Fehler zeigen dieselben Bildschirme wie zuvor (Zurück zum Dashboard bzw. Inhaltsbrowser öffnen) | | | |
| TC-0850 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0122 Zufallsmodus auf der Runner-Hülle (EXP-052 Scheibe 2, #3169)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0851 | `/shuffle-lesson/<set>` für ein heruntergeladenes Set mit mindestens zwei Lektionen öffnen: Kopf mit „Zurück zum Dashboard", Titel und Untertitel „N Fragen aus M Lektionen gemischt"; darunter der Fortschrittsbalken „Schritt 1 von N"; der Fuß sieht aus wie in einer Lektion (Chevron-Pfeil „Zurück" links, „Prüfen" mit Haken rechts), keine Pause, keine Optionen-Leiste | | | |
| TC-0852 | NEU: „Zurück" ist auf dem ersten Schritt deaktiviert; nach „Weiter" führt es einen Schritt zurück im selben Durchlauf | | | |
| TC-0853 | NEU: Zurück auf einen bereits beantworteten Schritt: die Antwort ist gesperrt (Lösung sichtbar, keine Eingabe), der Fuß zeigt „Weiter" statt „Prüfen", Enter geht weiter; in Statistik / Fehler trainieren zählt das Element danach GENAU EINMAL für diese Runde (erneutes Beantworten zeichnet keinen zweiten Versuch mehr auf, anders als bisher) | | | |
| TC-0854 | Zurück auf einen NOCH NICHT beantworteten Schritt: bleibt beantwortbar, „Prüfen" ist da | | | |
| TC-0855 | Enter: erster Enter prüft eine beantwortete Aufgabe, zweiter Enter geht weiter; ohne Antwort tut Enter nichts; mit ausgeschaltetem Enter-Kürzel (Einstellungen > Lernen) tut Enter nichts | | | |
| TC-0856 | NEU, am Telefon: nach „Weiter" (oder Enter) springt die Ansicht an den Anfang des neuen Schritts; Gerät drehen: Aufgabe und Fuß liegen wieder im Sichtfeld | | | |
| TC-0857 | Hinweise aus einem früheren Durchlauf zählen nicht (#3196): in einer Lektion einen Tipp aufdecken, dann den Zufallsmodus desselben Sets öffnen und das Element ohne Tipp beantworten: in der Statistik NICHT als „mit Tipp" markiert; ein Tipp IN der Sitzung zählt; „Nochmal mischen" beginnt wieder ohne Tipp-Merker und ohne gesperrte Schritte | | | |
| TC-0858 | NEU: Erweiterungsaufgaben (z. B. Sprechen und Aufnehmen, Kategorisieren, Fehler korrigieren, Leseverständnis, Bewertetes Quiz) und Multiple Choice aus dem Set werden mitgemischt und mit „Prüfen" gespielt (bisher nur die Kernaufgaben) | | | |
| TC-0859 | Zusammenfassung unverändert: Punktzahl mit Prozent, „aus M verschiedenen Lektionen", „Nochmal mischen", „Zurück zum Dashboard"; der Fuß zeigt dort nur „Zurück" | | | |
| TC-0860 | Ladezustand, „zu wenige Lektionen", „Set nicht heruntergeladen" und Fehler zeigen die gewohnten Bildschirme | | | |
| TC-0861 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0123 Endlosmodus auf der Runner-Hülle (EXP-052 Scheibe 2, #3169)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0862 | `/endless-lesson/<set>` für ein heruntergeladenes Set öffnen: Kopf mit "Zurück zum Dashboard" und Titel "Endlos-Übung"; darunter die Statuszeile "m:ss \| N Karten \| K richtig (P%)"; die Uhr läuft | | | |
| TC-0863 | NEU: die Statuszeile ist reine Anzeige (keine Knöpfe mehr darin); „Pause" und „Beenden" sitzen im Fuß links, „Prüfen" mit Haken rechts; es gibt KEIN „Zurück" (ein Strom hat keinen vorigen Schritt) | | | |
| TC-0864 | NEU: „Pause" im Fuß: die Aufgabe verschwindet hinter „Pausiert - mach eine kurze Pause.", die Uhr steht, „Prüfen" ist weg, Enter tut nichts; derselbe Knopf (jetzt „Fortsetzen") setzt fort, eine halb eingegebene Antwort ist noch da, die Uhr läuft weiter | | | |
| TC-0865 | „Beenden" (auch während der Pause) zeigt die Auswertung: Dauer, Karten, Richtig mit Prozent, erledigte Wiederholungen, neu gelernt, geübte Fehler, Übungs-XP; der einzige Knopf „Zurück zum Dashboard" hat den Fokus, Enter führt zum Dashboard; auf der Auswertung gibt es keinen Fuß | | | |
| TC-0866 | Enter: erster Enter prüft, zweiter Enter holt die nächste Karte; ohne Antwort tut Enter nichts | | | |
| TC-0867 | NEU, am Telefon: nach „Weiter" springt die Ansicht an den Anfang der neuen Karte; Gerät drehen: Karte und Fuß liegen wieder im Sichtfeld | | | |
| TC-0868 | Kommt dieselbe Karte im Strom wieder, ist sie frisch beantwortbar (keine Sperre) und zählt als neuer Versuch | | | |
| TC-0869 | Hinweise aus einem früheren Durchlauf zählen nicht (#3196): Tipp in einer Lektion aufdecken, dann den Endlosmodus öffnen und das Element ohne Tipp beantworten: in der Statistik NICHT als „mit Tipp" markiert | | | |
| TC-0870 | NEU: Erweiterungsaufgaben und Multiple Choice aus dem Set kommen im Strom vor. Mit einem Set, das „Sprechen und Aufnehmen" enthält (z. B. adaptive-learner-content oder alc-dog-training): Karte erscheint, der Browser fragt nach dem Mikrofon, Aufnahme starten und stoppen, „Prüfen", dann „Weiter": der Strom läuft mit der nächsten Karte weiter (Visual Device Check auf einem echten Telefon) | | | |
| TC-0871 | Ladezustand, „keine Aufgaben", „Set nicht heruntergeladen" und Fehler zeigen die gewohnten Bildschirme | | | |
| TC-0872 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0124 Adaptive Lektion auf der Runner-Hülle (EXP-052 Scheibe 3, #3169)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0873 | `/adaptive-lesson/<set>` für ein Set mit aktiven Fehlern öffnen: Kopf mit „Zurück zum Dashboard" und dem Titel der Lektion; direkt unter dem Titel der Transparenzblock („Diese Lektion konzentriert sich auf: ..." und „Basierend auf N aktiven Fehler(n)"); darunter der Fortschrittsbalken „Schritt 1 von N"; der Fuß sieht aus wie in einer Lektion (Chevron-Pfeil „Zurück" links, bei einer Aufgabe „Prüfen" mit Haken rechts), keine Pause, keine Optionen-Leiste | | | |
| TC-0874 | NEU (#3224): mit mindestens 3 aktiven Fehlern aus derselben Lektion beginnt die adaptive Lektion mit einer Theorieseite aus dieser Lektion: ihr Text mit Überschriften und Fettdruck, NICHT „Dieser Übung fehlt ein Übungstyp"; der Fuß zeigt nur „Weiter", kein „Prüfen"; „Weiter" (oder Enter) führt zur ersten Aufgabe, dort erscheint „Prüfen" | | | |
| TC-0875 | „Zurück" ist auf dem ersten Schritt deaktiviert; nach „Weiter" führt es einen Schritt zurück im selben Durchlauf | | | |
| TC-0876 | NEU: Enter (die adaptive Lektion hatte bisher kein Enter-Kürzel): erster Enter prüft eine beantwortete Aufgabe, zweiter Enter geht weiter; ohne Antwort tut Enter nichts; mit ausgeschaltetem Enter-Kürzel (Einstellungen > Lernen) tut Enter nichts | | | |
| TC-0877 | NEU: Zurück auf einen bereits beantworteten Schritt: die Antwort ist gesperrt (Lösung sichtbar, keine Eingabe), der Fuß zeigt „Weiter" statt „Prüfen", Enter geht weiter; in Statistik / Fehler trainieren zählt das Element danach GENAU EINMAL für diese Runde (erneutes Beantworten zeichnet keinen zweiten Versuch mehr auf, anders als bisher) | | | |
| TC-0878 | Zurück auf einen NOCH NICHT beantworteten Schritt: bleibt beantwortbar, „Prüfen" ist da | | | |
| TC-0879 | NEU, am Telefon: nach „Weiter" (oder Enter) springt die Ansicht an den Anfang des neuen Schritts; Gerät drehen: Aufgabe und Fuß liegen wieder im Sichtfeld | | | |
| TC-0880 | Hinweise aus einem früheren Durchlauf zählen nicht (#3196): in einer Lektion einen Tipp aufdecken, dann die adaptive Lektion desselben Sets öffnen und das Element ohne Tipp beantworten: in der Statistik NICHT als „mit Tipp" markiert; ein Tipp IN der Sitzung zählt | | | |
| TC-0881 | Zusammenfassung unverändert: Punktzahl mit Prozent, die Zeile „Verbesserung: +N Element(e) in dieser Sitzung gemeistert!" wenn in der Sitzung Elemente gemeistert wurden, der SRS-Hinweis, „Zurück zum Dashboard", darunter „Als Offline-Lektion speichern"; der Fuß zeigt dort nur „Zurück" | | | |
| TC-0882 | Ladezustand („Deine Fehler werden analysiert..."), „Noch nichts zum Anpassen" und „Set nicht heruntergeladen" zeigen die gewohnten Bildschirme; NEU: der Fehlerbildschirm ist der gemeinsame der Hülle (freundlicher Hinweis, den Rohfehler nur im Entwicklermodus, Knopf „Inhalts-Browser öffnen" statt „Zurück zum Dashboard") | | | |
| TC-0883 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0125 Fehler wiederholen auf der Runner-Hülle (EXP-052 Scheibe 3, #3169)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-0884 | Eine Lektion mit mindestens zwei Fehlern beenden, in der Zusammenfassung „Fehler wiederholen" öffnen: Kopf mit „Zurück zur Lektion" und dem Titel „Fehler wiederholen: <Lektion>"; darunter der Fortschrittsbalken „Schritt 1 von N" (N = Zahl der falschen Aufgaben); der Fuß sieht aus wie in einer Lektion (Chevron-Pfeil „Zurück" links, „Prüfen" mit Haken rechts), keine Pause | | | |
| TC-0885 | NEU: „Zurück" im Fuß (bisher gab es hier keins). Auf dem ersten Schritt deaktiviert; nach „Weiter" führt es einen Schritt zurück im selben Durchlauf, als reiner Rückblick | | | |
| TC-0886 | NEU: Zurück auf einen bereits beantworteten Schritt: die Antwort ist gesperrt (Lösung sichtbar, keine Eingabe), der Fuß zeigt „Weiter" statt „Prüfen", Enter geht weiter; in Statistik / Fehler trainieren zählt das Element GENAU EINMAL für diese Runde (kein zweiter Versuch durch erneutes Beantworten) | | | |
| TC-0887 | Zurück, BEVOR der aktuelle Schritt beantwortet ist, und wieder vor: dieser Schritt bleibt beantwortbar, „Prüfen" ist da | | | |
| TC-0888 | Enter: erster Enter prüft eine beantwortete Aufgabe, zweiter Enter geht weiter; ohne Antwort tut Enter nichts | | | |
| TC-0889 | NEU, am Telefon: nach „Weiter" (oder Enter) springt die Ansicht an den Anfang des neuen Schritts; Gerät drehen: Aufgabe und Fuß liegen wieder im Sichtfeld; ein sehr langes Wort im Lektionstitel bricht um, statt die Seite seitlich zu verbreitern (#2761) | | | |
| TC-0890 | Hinweise aus einem früheren Durchlauf zählen nicht (#3196): einen in der Lektion aufgedeckten Tipp stempelt die Wiederholung NICHT als „mit Tipp"; ein Tipp, der in Runde eins aufgedeckt wird, zählt auch in der nächsten Runde („Nochmal?") noch | | | |
| TC-0891 | Zusammenfassung: „X/Y jetzt richtig!"; alle richtig: „Alle Fehler korrigiert!" mit Konfetti, „Zurück zur Lektion" hat den Fokus, Enter führt zur Lektion; noch Fehler: „Noch N Fehler. Nochmal?" und „Zurück zur Lektion"; NEU: der Fuß zeigt dort „Zurück" (Rückblick auf den letzten, gesperrten Schritt) | | | |
| TC-0892 | „Nochmal?" spielt NUR die noch falschen Aufgaben, und die sind wieder beantwortbar (nicht gesperrt), „Zurück" ist auf deren erstem Schritt deaktiviert | | | |
| TC-0893 | Blitzrunde (#2888): Titel „Blitzrunde: <Set>", der Countdown-Ring steht direkt unter dem Titel und läuft pro Aufgabe; nach „Prüfen" hält er an; auf einem über „Zurück" wieder geöffneten, beantworteten Schritt läuft er nicht; „Zurück zur Lektion" und das Ende der Runde führen zur Set-Übersicht; eine gewöhnliche Wiederholung zeigt keinen Ring | | | |
| TC-0894 | NEU: die Seite direkt aufrufen (Adresse neu laden, ohne Aufgaben): Titel „Fehler wiederholen", „Nichts zu wiederholen - ...", Knopf „Zurück zum Dashboard" (bisher „Inhalts-Browser öffnen") | | | |
| TC-0895 | Beides im Browser-Modus (ohne Server) UND im Server-Modus prüfen | | | |

### TS-0144 Kompakter Kopf der Runner-Hülle am Telefon (#3173, #4098)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG |
|----|---------|---------------------|----|-----|
| TC-1032 | Am Telefon (oder Browserfenster schmaler als 640 px) eine Wiederholungssitzung öffnen | Der Kopf ist eine Zeile: „Zurück zum Dashboard" links, „Optionen" rechts. Kein „Lektion 0 von N", keine Schrittangabe im Kopf; die Schrittzahl steht nur im Fortschrittsbalken darunter („Schritt 1 von N") | | | |
| TC-1033 | „Optionen" antippen, dann noch einmal | Das Panel klappt auf und zeigt den Titel der Sitzung und den Untertitel, der die Elemente zählt; beim zweiten Tippen klappt es wieder zu. Der Pfeil am Knopf zeigt den Zustand | | | |
| TC-1034 | Adaptive Lektion am Telefon öffnen, „Optionen" antippen | Im Panel steht der Transparenzblock (warum diese Elemente gewählt wurden); eingeklappt ist er nicht zu sehen | | | |
| TC-1035 | Fehler wiederholen am Telefon öffnen, eine Textaufgabe antippen, so dass die Tastatur aufgeht | Links „Zurück zur Lektion", rechts „Optionen" mit dem Titel „Fehler wiederholen: <Lektion>"; mit offener Tastatur bleibt der Kopf einzeilig, das Eingabefeld bleibt sichtbar | | | |
| TC-1036 | Dieselben Seiten am Desktop (breiter als 640 px) | Der volle Kopf wie bisher: Zurück-Knopf, Titel als Überschrift, Untertitel, bei der adaptiven Lektion der Transparenzblock; kein „Optionen" im Kopf | | | |
| TC-1037 | Mit VoiceOver am Telefon die Überschriften der Seite durchgehen, „Optionen" zu und auf | Die Seite hat eine Überschrift mit dem Titel, auch bei zugeklapptem Panel; aufgeklappt wird der Titel nicht ein zweites Mal vorgelesen | | | |

### Session A: iPhone (iOS PWA/Standalone)

> Voraussetzung: #2050 gemerged, aktueller develop-Stand deployed (bzw. Preview).

#### TS-0002 A2. Mobile Scroll-to-Error (#2039, Visual-Device-Check vor Merge)

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0008 | Formular mit Validierungsfehler ausserhalb des Viewports provozieren (langes Formular, Fehler oben, Abschicken von unten). | | | |
| TC-0009 | Erwartet: automatischer Scroll zum ersten Fehlerfeld, Fehler sichtbar und fokussiert. | | | |
| TC-0010 | Einmal Hochformat, einmal mit eingeblendeter Tastatur. | | | |

#### TS-0003 A3. Rueckstands-Issues iOS

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0011 | Die offenen iOS-Verifikationspunkte aus dem Tracker in derselben Session abarbeiten (Liste aus den jeweiligen Issues, jeweils Ergebnis als Issue-Kommentar). | | | |

#### TS-0004 A3b. Einstieg für Wiederkehrer bleibt nie leer (#2573)

> Robustheit beim Nachladen auf iOS - der Einstieg darf nie einen leeren Inhaltsbereich unter intakter Kopf-/Navigationsleiste hinterlassen:

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0012 | Als WIEDERKEHRENDER Nutzer (Daten vorhanden) die App-URL frisch öffnen (z. B. einen geteilten QR-Code der App-URL scannen). Erwartet: du landest auf dem Dashboard - nie ein komplett leerer Inhaltsbereich zwischen Kopfzeile und unterer Navigationsleiste. | | | |
| TC-0013 | Während eine Ansicht lädt, erscheint eine sichtbare Ladeanzeige (Spinner + „Lädt ..."), nie ein leerer Kasten. | | | |
| TC-0014 | Fehlerfall erzwingen: Gerät offline / drosseln, sodass eine Lazy-Ansicht nicht laden kann, dann eine Route öffnen. Erwartet: nach kurzer Wartezeit eine lesbare Meldung („Das dauert länger als erwartet." bzw. „Diese Ansicht ließ sich nicht laden.") mit „Neu laden"-Knopf - kein stiller Leerbildschirm. | | | |

#### TS-0005 A4. Lektion löschen (#2064, gemerged) - überschneidet sich mit A1

> Dieses Feature verlangt laut Testplan beide Speichermodi plus Backup-Round-Trip inklusive iOS-Standalone. Das ist in der Substanz derselbe Ablauf wie A1. Beides in einem Durchgang erledigen (siehe auch den Abschnitt "Einzelne Lektion löschen (#2064)" weiter unten):

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0015 | In "Meine Inhalte" eine Lektion mit vorhandenem Lernfortschritt löschen. | | | |
| TC-0016 | Bestätigungsdialog prüfen: Nennt er den Lernfortschritt (gelernte Karten), nicht nur die Uebungszahl? | | | |
| TC-0017 | Nach dem Löschen: Lektion weg, keine verwaisten Karten in der Wiederholung, Favorit entfernt, Nummerierung mit Luecke wie entschieden. | | | |
| TC-0018 | Backup von VOR dem Löschen importieren: Lektion kommt zurück (Backup ist ein Zeitpunkt, so entschieden). Das ist erwartetes Verhalten, kein Fehler. | | | |
| TC-0019 | Beide Speichermodi. | | | |

#### TS-0006 A5. Wizard-Schritt-Reset (#2061, gemerged) - kurz, auch am Desktop möglich

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0020 | Buch-Set öffnen, "Lektion bearbeiten", zu Schritt 2 navigieren. | | | |
| TC-0021 | Im Dropdown ein anderes Kapitel wählen: Schritt 2 bleibt, Übungen der neuen Lektion erscheinen. | | | |
| TC-0022 | Randfälle: Wechsel zu einer Lektion ohne Übungen, Rückwärtswechsel. | | | |

#### TS-0007 A6. Lektionsreihenfolge verschieben (#2172, gemerged)

> Die Anzeigereihenfolge ist ein eigenes Feld; Verschieben ändert die Sortierung, nie die Identität einer Lektion. iOS-Standalone ist der heiklere Fall (Verschieben auf dem Telefon).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0023 | In "Meine Inhalte" ein mehrlektionales (Buch-)Set aufklappen -> "Lektionen verwalten". | | | |
| TC-0024 | Je Lektion sind Auf/Ab-Bedienelemente sichtbar. Beim ersten Eintrag ist "Auf" deaktiviert, beim letzten "Ab" deaktiviert (kein wirkungsloses Klicken). | | | |
| TC-0025 | Nur mit der Tastatur bedienbar: mit Tab zum Auf/Ab-Element, mit Leertaste/Enter auslösen. Der Screenreader liest eine verstaendliche Bezeichnung ("Lektion X nach oben verschieben") und nach dem Verschieben die neue Position ("X ist jetzt an Position n von m"). | | | |
| TC-0026 | Reihenfolge ist SOFORT gespeichert - keine gesonderte Speichern-Aktion. Seite neu laden (oder Set zu- und wieder aufklappen): die geänderte Reihenfolge bleibt. | | | |
| TC-0027 | Wirkt auf die LERNFOLGE (#2212), nicht nur die Liste: nach dem Verschieben öffnet das Set mit der neuen ersten Lektion, und die Weiter-Navigation ("nächste Lektion") folgt der gewählten Reihenfolge - in beiden Speichermodi. | | | |
| TC-0028 | Bestehende Sets: ohne eigenes Verschieben zeigt sich die bisherige Reihenfolge unverändert (kein stilles Umsortieren). | | | |
| TC-0029 | Identität unberührt: nach mehreren Verschiebungen einer Lektion mit vorhandenem Lernfortschritt bleibt der Fortschritt zugeordnet, keine verwaisten Wiederholungskarten, Löschen trifft weiter die richtige Lektion. | | | |
| TC-0030 | Backup-Round-Trip: Export -> Speicher leeren -> Import bringt die gewählte Reihenfolge zurück. | | | |
| TC-0031 | Beide Speichermodi (API + Dexie). | | | |
| TC-0032 | iOS-Standalone (PWA vom Home-Bildschirm): Verschieben per Touch und die Positions-Rückmeldung funktionieren, Reihenfolge bleibt nach dem Schliessen und Wiederoeffnen. | | | |

#### TS-0008 A6b. Importreihenfolge folgt der Quelle (#2173, gemerged)

> Nach einem Buch-/Text-Import stehen die Lektionen in Quell-/Kapitelreihenfolge, nicht alphabetisch nach Titel (früher: Epilog vor Kapitel 1). Die Reihenfolge wird beim Import in denselben Overlay-Speicher wie das Verschieben (#2172) geschrieben; Dateinamen/Identitäten bleiben unberührt. Der heikle Fall ist die Herkunft: eine eigene Verschiebung des Nutzers darf ein erneuter Import NICHT überschreiben.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0033 | Ein Buch mit Kapiteln importieren, deren Titel alphabetisch NICHT der Kapitelfolge entsprechen (z. B. ein "Epilog" oder "Anhang"). Nach dem Import zeigt "Lektionen verwalten" die Kapitel in Buchreihenfolge, nicht alphabetisch. | | | |
| TC-0034 | Wirkt auf die LERNFOLGE, nicht nur die Liste: das Set öffnet mit der ersten Quell-Lektion, die Weiter-Navigation folgt der Quellreihenfolge - in beiden Speichermodi (API + Dexie). | | | |
| TC-0035 | Identität unberührt: Lernfortschritt/Wiederholungskarten bleiben zugeordnet (keine Umnummerierung der Dateinamen). | | | |
| TC-0036 | Nutzer gewinnt: eine Lektion von Hand verschieben, dann dasselbe Buch erneut importieren (bzw. Inhalt aktualisieren). Die eigene Reihenfolge bleibt erhalten, wird NICHT still zurückgesetzt. | | | |
| TC-0037 | Neue Lektionen bei erneutem Import nach eigenem Verschieben landen am Ende (sichtbar, nicht eingestreut); entfernte Lektionen verschwinden, die übrige gewählte Reihenfolge bleibt. | | | |
| TC-0038 | Bestehende (vor #2173 importierte) Sets werden nicht automatisch umsortiert; der Nutzer zieht sie über "Lektionen verwalten" (#2172) gerade. | | | |
| TC-0039 | Backup-Round-Trip: Export -> Speicher leeren -> Import bringt die Reihenfolge zurück. | | | |
| TC-0040 | iOS-Standalone (PWA vom Home-Bildschirm): frisch importiertes Buch in der installierten PWA öffnen - die Kapitel stehen in Buchreihenfolge, und eine eigene Verschiebung überlebt ein Schliessen und Wiederoeffnen. | | | |

#### TS-0009 A6c. Downloadreihenfolge folgt dem Manifest (#2367)

> Heruntergeladene Sets (Registry/Quellen-Browser) zeigen die Lektionen in der im Set-Manifest deklarierten Reihenfolge (metadata.lessons), nicht mehr alphabetisch nach Dateinamen. Der heikle Fall sind gemischte zwei- und dreistellige Präfixe: alphabetisch sortiert 100- zwischen 10- und 11-. Gilt an beiden Nähten: Dexie-Download (Overlay-Seed wie beim Import, #2173) und API-Modus (Backend-Listung folgt dem Manifest).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0041 | Ein Set mit gemischten Präfixen herunterladen (z. B. alc-psychology psych-intro, 01- bis 112-). "Lektionen verwalten" zeigt die Lektionen in Manifestreihenfolge: 99- vor 100-. | | | |
| TC-0042 | Wirkt auf die LERNFOLGE: das Set öffnet mit der ersten Lektion laut Manifest, "nächste Lektion" folgt der Manifestfolge - in beiden Speichermodi (API + Dexie). | | | |
| TC-0043 | Nutzer gewinnt: eine Lektion von Hand verschieben, dann das Set erneut herunterladen / aktualisieren. Die eigene Reihenfolge bleibt. | | | |
| TC-0044 | Sets ohne metadata.lessons im Manifest verhalten sich unverändert (alphabetische Reihenfolge, kein stilles Umsortieren). | | | |

#### TS-0126 A6d. ZIP-Import behält das Sprachpaar (#3244)

> Ein Set-ZIP, dessen Manifest `target_language`/`source_language` trägt, kam vorher als en->en an; ein Export und erneuter Import setzte die Ausgangssprache auf en zurück.

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0896 | In "Meine Inhalte" ein Set mit Ausgangssprache Deutsch (z. B. fr-a1 aus dem Deutsch-Baum) als ZIP exportieren ("Als Datei speichern") und unter "Importieren" wieder importieren. Das importierte Set zeigt Französisch als Zielsprache und Deutsch als Ausgangssprache, und die Sprachausgabe der Karten spricht Französisch. | | | |
| TC-0897 | Ein älteres Set-ZIP, dessen Manifest nur `language` trägt, importiert weiter mit dieser Zielsprache und Englisch als Ausgangssprache. | | | |
| TC-0898 | Beide Speichermodi (API + Dexie). | | | |

#### TS-0010 A7. Bearbeiten je Lektion, nicht je Set (#2210)

> Bearbeiten gehört an die Lektion, nicht an das Set. Der Set-Knopf riet früher, welche Lektion gemeint ist, und öffnete immer die erste. Drei gleichartige Zeilen-Knöpfe (Abspielen/Bearbeiten/Löschen) brauchen unterscheidbare, titelbezogene Bezeichnungen. iOS-Standalone ist der heiklere Fall (drei plus Auf/Ab je Zeile auf dem Telefon).

| TC | Schritt | Erwartetes Ergebnis | OK | BUG (Screenshot + Browser/Gerät) |
|----|----|----|----|----|
| TC-0045 | In "Meine Inhalte" ein mehrlektionales (Buch-)Set aufklappen -> "Lektionen verwalten". Je Lektion sind jetzt Abspielen, Bearbeiten und Löschen sichtbar (zusätzlich zu Auf/Ab). | | | |
| TC-0046 | Bei einem Set mit MEHREREN Lektionen gibt es KEINEN Bearbeiten-Knopf mehr auf Set-Ebene (er würde nur raten). | | | |
| TC-0047 | Bei einem Set mit EINER Lektion bleibt der Bearbeiten-Knopf auf Set-Ebene (eindeutig = diese eine Lektion). | | | |
| TC-0048 | Bearbeiten der ZWEITEN oder dritten Lektion öffnet genau DIESE Lektion im Editor (nicht die erste). Nach dem Verschieben trifft Bearbeiten weiterhin die richtige Lektion (Identität, nicht Position). | | | |
| TC-0049 | Nur mit der Tastatur bedienbar: mit Tab zu Abspielen/Bearbeiten/Löschen, mit Leertaste/Enter auslösen. Der Screenreader liest je Knopf eine unterscheidbare Bezeichnung mit Lektionstitel ("Lektion X bearbeiten"), keine drei gleich klingenden Knöpfe. | | | |
| TC-0050 | Beide Speichermodi (API + Dexie). | | | |
| TC-0051 | iOS-Standalone (PWA vom Home-Bildschirm): alle Zeilen-Knöpfe sind mit dem Finger sicher und ohne Fehlgriff bedienbar; Bearbeiten öffnet die richtige Lektion. | | | |

## 4. Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei wurde aus dem konsolidierten Testplan `docs/manual-tests/testplan-adaptive-learner.md` extrahiert (PRIO 4, Teil 4: Geräte, Themes, Server, Avatar, Runner-Hülle, AI). Enthält intern PRIO 5–11 für optionale/gerätespezifische Abschnitte.*
