# Manueller Testplan - Adaptive Learner — Modulare Aufteilung

Dieser Konsolidierungs-Testplan wurde in modulare Dateien aufgeteilt, die
einzeln von einem Tester durchgearbeitet werden können. Jede Datei trägt
ihre eigene PRIO, Issues, Voraussetzungen, Setup und nummerierte Testfälle
mit permanenten TC-IDs.

Navigations-Hinweis: Der Content-Bereich ist ein Tab-Hub unter `/content`
(`?tab=discover` = Entdecken, `?tab=my` = Meine Inhalte, `?tab=import` =
Import). Die alten Routen `/discover` + `/import` leiten weiter. **Meine
Lektionen**, der **Lektion-Import**, **Bearbeiten**, **Als Datei speichern**
und **Zu Set kombinieren** liegen alle im Tab **Meine Inhalte** (`?tab=my`).
Backup + KI-Schlüssel-Tresor (KeyVault) liegen unter **Settings → Daten**;
die Provider-Übersicht unter **Settings → KI**; Content-Repos unter
**Settings → Daten**.

Für jeden manuellen Testfall: OK / BUG (Screenshot + Browser + Beschreibung).

---

## Modulare Testplan-Dateien

Jedes Modul unten kann eigenständig durchgearbeitet werden. Die ausführlichen
Testfälle mit Schritten, erwartetem Ergebnis und OK/BUG-Spalte leben in der
verlinkten Datei.

| Datei | PRIO | Inhalt | Issues |
|-------|------|--------|--------|
| `docs/manual-tests/backup/testplan-backup-acceptance.md` | 1 | Backup-Akzeptanztest (Launch-Gate), Restore, Zusammenführen/Zurücksetzen, Versionenprüfung | #1087, #2050, #2171, #2064, #3787, #3827 |
| `docs/manual-tests/launcher/testplan-launcher-desktop.md` | 2 | Launcher Desktop: Grundfunktion, Port, Portwechsel, Zustände, Deinstallation, Cleanup, Windows | #2069, #2167, #31, #3270, #3169 |
| `docs/manual-tests/content/testplan-content-quality.md` | 3 | Content-Qualität (Native-Speaker Stichprobe): Übersetzungen, Fachbegriffe, KI-Fehlerkorrektur | #2355, #2364 |
| `docs/manual-tests/ux/testplan-ux-learning-exercises-games.md` | 4 | Übungstypen, Testmodus, Lern-Modi, Spielmodus (alle Untersektionen: Maskottchen, Sounds, Spannung, Arcade, Tickets, Bonus-Lektionen, Juice) | #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #2844, #2849, #2861, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874 |
| `docs/manual-tests/ux/testplan-ux-learning-settings-create.md` | 4 | Settings-Tabs, Bereichsleiste + Deep-Link, Zusammenfassung, Korrekturrunde, Create-Lesson-Wizard, Karten-Bild-Upload, Lesson-Player UX, Diagnose-Sonde, KI-Prüfung, Plugins | #2956, #2959, #2962, #3122, #2961, #2479, #2757, #2496, #3125, #2125, #2654, #2655, #2656, #3356, #3839, #1672, #1681, #1685, #2755, #1745, #2510, #2522, #2992, #1946, #2036, #1927, #1949, #2353, #2355, #2356, #1740, #2519, #1919, #1967, #1970, #1971, #2061, #1989, #1860, #1741, #1721, #1730, #1716, #1929, #1724, #2384, #1674, #1756, #1852, #1887, #2817, #1895, #2508, #1911, #2095, #2817, #3002, #3012, #3007, #3006, #2904, #3001, #3081, #2985, #3092, #3339, #3355, #1888, #2992, #3387, #3389, #2511, #3072, #1763, #1764, #1644, #3075, #3364, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4141 |
| `docs/manual-tests/ux/testplan-ux-learning-content-hub.md` | 4 | Content Hub, Discover, Dashboard, Diagnose & Support, Update-Schutz, Ausmusterung, Wiederherstellung, Download-Sichtbarkeit, Löschen, Social Sharing | #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4148, #4249, #4276 |
| `docs/manual-tests/devices/testplan-ux-learning-devices-server.md` | 4 | Geräte-spezifisch (iPhone, Android, Desktop PWA), Themes, Server-Modus, Landeseite, Rechtstexte, Docs-Site, Selektiver Datenexport, Avatar-Galerie, Wiederholung, Runner-Hülle (Wiederholung/Zufall/Endlos/Adaptiv/Fehler wiederholen), AI Features | #3377, #3806, #3436, #3812, #3840, #1896, #2693, #1765, #1769, #2512, #1569, #1928, #2666, #3760, #3805, #3765, #3782, #1357, #1873, #2266, #2409, #3113, #3807, #3139, #3878, #3802, #3843, #3854, #3858, #2840, #2848, #2862, #2850, #3170, #3169, #3499, #3196, #3224, #2761, #4137, #4169, #4170 |
| `docs/manual-tests/templates/testplan-template.md` | – | Vorlage für neue Testplan-Dateien (Struktur, IDs, OK/BUG-Spalte) | – |

---

## Testplan-ID-Regel

Jede Checkbox (`- [ ]`) trägt eine permanente Fall-ID (`TC-XXXX`) und jede
Suite-Überschrift eine Suite-ID (`TS-XXXX`). Neue IDs werden mit
`python3 scripts/testplan_ids.py --assign` vergeben, nie von Hand gewählt.
IDs werden nie wiederverwendet oder neu nummeriert. Die IDs leben in den
modularen Dateien, nicht in dieser Übersicht.

---

## TEIL B: Automatisierte Tests

Siehe die Untersektion „TEIL B: AUTOMATISIERTE TESTS (Referenz)" am Ende
der ursprünglichen Datei (Vitest, Backend, Launcher, Accessibility, Visual
Regression, CI Gates). Diese Tests laufen in CI oder via `make test` und
werden hier nur zur Dokumentation aufgeführt.

---

## Ergebnisse melden

- Jeder Testfall: OK / BUG (Screenshot + Browser/Gerät + Beschreibung).
- Bei JEDEM Abweichen: Screenshot + welcher Schritt, daraus wird ein Issue mit Forensik.
- Ergebnisse als Kommentar im entsprechenden GitHub-Issue dokumentieren.

---
*Hinweis: Diese Datei ist der konsolidierte Übersichtseintrag. Die ausführlichen
Testfälle leben in den modularen Dateien oben. Die alte, nicht aufgeteilte
Version ist nicht mehr aktiv.*
