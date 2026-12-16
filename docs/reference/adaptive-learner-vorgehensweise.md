# Adaptive Learner Vorgehensweise (etabliert, Sessions 1-4)

## Rollen

Die folgenden Rollen sind nach Aufgaben getrennt. **Aktuell werden alle menschlichen Rollen von einer Person ausgefüllt**; die Trennung erlaubt, einzelne Rollen später ohne Umbau des Dokuments an weitere Personen zu übergeben.

**Menschliche Rollen:**
* **Architekt:** Architektur- und Scoping-Entscheidungen, Prioritäten, Human-in-the-Loop. Bestimmt den nächsten Task.
* **QA-Tester:** Manuelles Testen, Geräteverifikation (Visual-Device-Check), Backup-Akzeptanztest.
* **Release-Manager:** Release-Gates, Release-Cut, Tag/Publish, Rollback-Entscheidung.
* **Sparring Partner:** Prompts schreiben, Agenten koordinieren, Architektur-Beratung.

**Agenten-Rollen:**
* **CCW:** Frontend, Features, E2E, Visual Regression, Doku (Claude Code Web).
* **CC:** Backend, Infra, Launcher, Doku (Claude Code lokal).
* **CCWc:** Content-Repository-Agent (Lektionen, Sets, search-index.json).

## Workflow

**1. Finding -> Prompt -> Fix -> Weiter**
Kein Debattieren, kein Überanalysieren. Root Cause zuerst, dann implementieren.

**2. Issue-First (GITHUB-ISSUE-PFLICHT)**
GitHub Issue vor jedem Code. `gh issue list --search` für Duplikate. Related-to Referenzen nutzen. Gilt für alle Agenten (CC, CCW, CCWc). ISSUE-LIFECYCLE: Closes/Related im Commit. Bei Sub-Aufgaben Sub-Issue statt Umbrella-Issue (SUB-ISSUE-CLOSES).

**3. Begrenzte Autonomie-Direktive**
Keine Rückfragen bei bekannten Mustern. Alle Schritte in einem Pass. Entscheidungen basieren auf der Projektarchitektur, nicht auf Rückfragen. Testfehler autonom fixen, bevor gestoppt wird. Commits in logischen Blöcken, dann Push + PR öffnen (PR-PFLICHT, Punkt 4), Endbericht am Schluss. Autonomie heißt "nicht auf Bestätigung warten" - NICHT "den PR weglassen, weil er nicht ausdrücklich gefordert war". Proaktive Prompt-Kettung ist erlaubt.
Stopp NUR bei echten Blockern: Abweichung von der EXP-Architektur, unklarer Root Cause, oder ein Defekt, der eine Architekturentscheidung erfordert. Fragen, die aus der bestehenden Architektur beantwortbar sind, lösen keinen Stopp aus. Kosmetisches Patchen über einem ungeklärten Defekt ist verboten.

**4. PR-Target: develop (NICHT main!) + PR-PFLICHT**
Gitflow Pflicht. `develop` ist Default-Branch und Integrationsziel. `main` NUR für Releases. Production deployt aus `main`, Preview/Staging aus `develop`. Release-Sperre: kein Code nach `develop`, wenn ein Release-Branch offen ist. No-Amend auf offenen PRs.
**PR-PFLICHT (Regel in `.claude/rules/ai-workflow/pr-policy.md`):** Jede gepushte Code-Änderung öffnet einen PR gegen `develop` - IMMER, unabhängig davon, ob der Auftrag es explizit verlangt. "Kein PR, nicht angefordert" ist keine gültige Abschluss-Meldung; ein gepushter Branch ohne PR ist unfertige Arbeit. Ausnahmen nur: Release-Sperre und reine Analyse-/Status-/Doku-Frage-Aufträge, die nichts committen. Ein explizites "nur pushen, kein PR" wird respektiert; das Fehlen einer expliziten Aufforderung ist kein Grund, den PR zu überspringen.
**TESTPLAN-PFLICHT (Regel in `.claude/rules/ai-workflow/testplan-policy.md`):** Jeder PR mit nutzersichtbarer Funktionalität (neue Buttons, neue Wizard-Schritte, neue Übungstypen, geänderte Nutzerabläufe) aktualisiert den manuellen Testplan (`docs/manual-tests/testplan-adaptive-learner.md` + `testplan-adaptive-learner-en.md`, beide Sprachfassungen synchron) im SELBEN PR - oder hinterlässt, wenn das den PR-Scope sprengen würde, einen direkt referenzierten Follow-up-Kommentar auf #1087 mit den ausstehenden Testplan-Ergänzungen. "Testplan-Update wurde nicht explizit gefordert" ist keine gültige Begründung, es wegzulassen - dritte Regel der PFLICHT-Familie neben GITHUB-ISSUE-PFLICHT und PR-PFLICHT. Ausnahmen: reine interne Refactorings ohne Verhaltensänderung (z. B. die #1450-Datei-Splits), reine Infrastruktur-/CI-Änderungen, reine Doku-Fixes, Bugfixes ohne neuen Nutzerpfad (kein neuer Testfall nötig; ein bestehender Testfall wird aber korrigiert, falls er die Regression beschrieb).

```mermaid
gitGraph
    commit id: "develop"
    branch feature
    checkout feature
    commit id: "Issue-First"
    commit id: "Fix + Tests"
    checkout main
    merge feature tag: "PR gegen develop"
    branch release
    checkout release
    commit id: "release-prepare"
    commit id: "release-test"
    checkout main
    merge release tag: "v1.96.0"
    branch hotfix
    checkout hotfix
    commit id: "P0-Fix"
    checkout main
    merge hotfix tag: "v1.96.1"
```

*Hinweis: `feature` und `hotfix` mergen konzeptionell nach `develop` bzw. zurück; das Diagramm zeigt den Fluss vereinfacht. `main` trägt ausschließlich Release- und Hotfix-Tags.*

**5. Wiederverwendung vor Neuerstellung (Library-First & Verify-First)**
Native Language APIs -> Framework -> Library -> Selbst bauen (letzter Ausweg). Vor jeder Implementierung prüfen, ob Infrastruktur oder Code bereits existiert. Keine neuen Repos/Frameworks ohne Not.

**6. Half-Wired verboten**
Nie halb verdrahtete Features shippen. Entweder komplett oder gar nicht.

**7. Root Cause vor Fix**
Agenten neigen dazu, Fixes zu erfinden ohne die Ursache zu verstehen. Ehrliche Triage zuerst. Kein kosmetischer Fix über einem ungeklärten Defekt.

**8. Prio-Reihenfolge**
**Meta-Regel (WIP-Limit, gilt vor der Typ-Liste):** Offene, bereits begonnene PRs zuerst abschließen, bevor neue Arbeit beginnt. Erst fertigmachen, was offen ist, dann Neues anfangen. Senkt Cycle Time, verhindert angefangene-aber-nie-fertige Arbeit.
**Work-Item-Typen (in dieser Reihenfolge):** Hotfix (P0 Production) > Bug > Tech Debt/Infra > UI/UX > Cleanup > Feature > Release.
Stufen: P0 (Blocker) -> P1 (Bug) -> P2 (BF/UK) -> P3 (Nice-to-have) -> P4 (Vision). Keine Diskussion, direkt zuweisen.

**9. Prompts sofort liefern**
Wenn die Richtung klar ist: Prompt schreiben, nicht fragen. Entscheidungsfragen können danach geklärt werden.

**10. Kein Wunschkonzert**
Der Architekt bestimmt den nächsten Task nach Prio und weist direkt zu. Nicht "was soll X machen?" fragen.

**11. EXP-Dokumente für Entscheidungen**
Jede signifikante Feature-/Architektur-Entscheidung bekommt ein nummeriertes EXP-Dokument (aktuell 34+). Design vor Code.

## Merge-Gate-Pipeline

Der Weg von einem Finding bis zum grünen Merge auf `develop`:

```mermaid
flowchart TD
    A[Finding] --> B{Issue existiert?}
    B -->|nein| C[GitHub Issue anlegen]
    B -->|ja| D[Related-to referenzieren]
    C --> E[Root Cause klären]
    D --> E
    E --> F{Root Cause klar?}
    F -->|nein| G[STOPP: Eskalation an Architekt]
    F -->|ja| H[Branch aus develop]
    H --> I[Fix + mind. Reproduktion/Happy/Edge/Grenzwert-Tests]
    I --> J[tsc + Vitest grün]
    J --> K{UI betroffen?}
    K -->|ja| L[Visual Regression Baseline + Visual-Device-Check QA-Tester]
    K -->|nein| M[PR gegen develop]
    L --> M
    M --> N{CI grün?}
    N -->|nein| I
    N -->|ja| O[Merge auf develop]
```

## Architektur-Regeln (AL-spezifisch)

* **DESIGN-TOKEN-ARCHITECTURE:** CSS-Variablen plus token-backed Tailwind. Keine Inline-Styles, keine Fixed-Palette, keine externen CSS-Module. `no-hardcoded-colors`-Guard.
* **TAILWIND-ONLY:** Styling ausschließlich über Tailwind-Utilities.
* **DEXIE-MODE-REGEL:** App läuft in zwei Storage-Modi (API + Dexie/IndexedDB). Beide Modi müssen jede Änderung tragen.
* **SYNC-UI-GATE:** Sync-Funktionen im Dexie-Modus ausgeblendet.
* **FUNKTION-NICHT-VERFÜGBAR:** Nicht verfügbare Funktionen ausblenden, nicht ausgrauen (kein Graying-out).
* **IStorageService Seam + guardedFetch:** Storage-Zugriff über das Seam, nicht direkt.
* **Repository Pattern:** Im Service-Layer. God-File- und God-Folder-Strukturen sind strikt verboten.
* **PluginForge/pluggy Hook-Architektur:** Für alle neuen Backend-Module.
* **R-M-W-Disziplin:** Atomare Dexie-Operationen (`db.transaction("rw")`, `table.modify()`), kein ungeschütztes get-spread-put. Unique Constraints auf user-skalierte Tabellen.
* **UI-Standards:** 44px Touch Targets, Barrel Exports (index.ts als Modul-API), `shared/` für wiederverwendbare Komponenten.

## Quality Gates

* **tsc + Vitest grün nach JEDEM Commit.**
* **Explicit `git add [paths]`** (kein `-A`). `git status` vor jedem Commit.
* **Kein `Co-Authored-By`.**
* **i18n: alle 11 Kataloge** (UI-Sprachen). Alle sichtbaren Strings über die Übersetzungsschicht, keine Hardcodes. Source of Truth sind die Backend-YAMLs, gespiegelt via `make sync-i18n`.
* **Echte UTF-8-Umlaute:** ä, ö, ü, ß. ae/oe/ue sind als Ersatz strikt verboten.
* **Ratchet-Guards:** Kohäsions-Watcher (WARN >500, ERROR >1000), File-Size-Baseline, Complexity-Gate (radon E/F, ESLint cx >20). madge 0 Zyklen.
* **Test Impact Analysis:** `vitest --changed` und `pytest --testmon` auf PRs. Volle Suite (5758+ FE, 1200+ BE) nachts plus bei Release.
* **CI-Nachtschicht:** Security-Scan (pip-audit, bun audit, bandit), Coverage, Complexity-Report nachts; der Dexie-Smoke nachts und vor einem Release; ein PR führt nur die Pflicht-Checks und die Security-Scans aus (#4048). Wer berührt, was eine Nachtschicht-Prüfung misst, startet sie vor dem Merge per Dispatch auf seinem Branch.
* **axe-core a11y** plus ESLint bei 0 Warnings.

## Visual-Nachweis (zwei getrennte Mechanismen, beide Pflicht bei UI)

**A. Visual Regression (automatisiert):**
Playwright Visual Regression gegen die Baselines unter `e2e/visual/screenshots/`. Bei UI-Änderung werden die Baselines in CI neu gerendert (`visual-regression.yml` mit `update_baselines=true` oder das Label `refresh-visual-baselines`), weil Font-Anti-Aliasing sich pro Maschine unterscheidet; jedes geänderte Bild wird vor dem Commit geprüft.

**B. Visual-Device-Check (manuell, QA-Tester):**
Agenten können keine Browser öffnen. Jedes sichtbare/interaktive Feature wird VOR dem Merge manuell auf echtem Gerät geprüft: iPhone plus Desktop-Chrome/Brave. "CI grün heißt nicht Browser grün". Dieses Gate ist nicht durch automatisierte Screenshots ersetzbar.
**Bekanntes Skalierungsrisiko:** Der Device-Check liegt aktuell bei einer einzelnen Person (QA-Tester-Rolle) und wird mit wachsender Feature-Zahl zum Engpass im Merge-Fluss. Mitigation-Optionen: Cloud Device Farm, oder selektiver Device-Check (nur interaktive/layout-kritische Features, rein textuelle Änderungen ausgenommen). **Owner:** QA-Tester. **Evaluation:** nach Abschluss der Closed Beta.

## Release-Gates & Rollback (vor jedem Tag)

* **BACKUP-AKZEPTANZTEST (manuell, QA-Tester):** Echter Round-Trip-Beweis (Backup erstellen -> Browser-Daten komplett löschen -> Wiederherstellen -> Sets/Fortschritt/Settings/Theme prüfen, inkl. Cross-Mode GH-Pages -> Lokal) VOR backup-bezogenen Merges und vor Release.
* **E2E Smoke grün** vor Release-Tag.
* **Visual-Device-Check** der release-relevanten UI-Features (QA-Tester).
* **Release-Reihenfolge (Release-Manager):** alle Agenten-PRs gemergt -> Gates bestanden -> Changelog auf develop -> `release/x.y.z` schneiden lassen (`release.yml`, Stufe `prepare`: Bump und Gate vor dem Push) -> Finish über `release-finish.yml`; Reihenfolge und Befehle in `.claude/rules/release-workflow.md`.
* **Rollback-Strategie (Release-Manager):** Bei P0-Fehlern in Production sofortiger Rollback auf den letzten stabilen `main`-Tag. Hotfix-Branch wird erst nach dem Rollback erstellt, vom stabilen Tag aus, und folgt demselben Gate-Satz wie ein regulärer Release.

```mermaid
flowchart TD
    A[develop release-fähig] --> D[Changelog auf develop, per PR]
    D --> B[release.yml prepare: Branch schneiden]
    B --> C[Version setzen: sync-versions + verify-pins]
    C --> E[release-test: Vitest + Dexie-Smoke, vor dem Push]
    E --> F{grün?}
    F -->|nein| G[Fix auf develop, NICHT taggen]
    G --> E
    F -->|ja| H[BACKUP-AKZEPTANZTEST manuell]
    H --> I{bestanden?}
    I -->|nein| G
    I -->|ja| J[release-finish.yml: Merge, Tag, Release-Entwurf]
    J --> K[Tag auf main + GitHub Release]
    K --> L{P0 in Production?}
    L -->|nein| M[stabil]
    L -->|ja| N[Rollback auf letzten stabilen main-Tag]
    N --> O[Hotfix-Branch vom stabilen Tag]
    O --> E
```

## Plattform-Risiken (im Blick behalten)

* **iOS WKWebView:** IndexedDB kann unter Storage-Druck evakuiert werden. Mitigation: bestehender Export (Anki, Markdown, PDF).
* **PWA-first, keine Migration:** Capacitor/React Native/Kotlin sind NICHT der Weg. Bestehende PWA härten.

## Kommunikation

* Deutsch im Team.
* Englische Prompts an Agenten (echte UTF-8-Umlaute).
* Keine Em-Dashes, kein Hedging, keine Verbosität.
* Direkt, pragmatisch, keine Energie-Warnungen.
* Terse Direktiven ("ja", "go", "weiter" = fortfahren).
* Abkürzungen: S=Settings, UK=UX/UI-Konform, BF=Benutzerfreundlich, CLC=Clean Code, CC/CCW/CCWc für Agenten.

## Staged Launch (Disziplin)

Warm Audience (Medium + Facebook) -> Closed Beta (5-10 Tester + Native-Speaker-Content-Review) -> Reddit Soft-Launch -> Show HN (nach ausreichender Soak-Zeit). Unverifizierte Sprachsets (JA/KO/ZH) bis zum Native-Speaker-Review aus allen öffentlichen Pitches ausgeschlossen. Testzahlen allein sind kein Stabilitätsbeweis.
```mermaid
flowchart LR
    A[Warm Audience<br/>Medium + Facebook] --> B[Closed Beta<br/>5-10 Tester + Native-Speaker-Review]
    B --> C[Reddit Soft-Launch]
    C --> D[Show HN<br/>nach Soak-Zeit]
    E[JA/KO/ZH unverifiziert] -.ausgeschlossen bis Review.-> A
```
