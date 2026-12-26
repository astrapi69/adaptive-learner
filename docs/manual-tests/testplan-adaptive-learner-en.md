# Manual Test Plan - Adaptive Learner — Modular Split

This consolidated test plan has been split into modular files that can each be
worked through individually by a tester. Each file carries its own PRIO, issues,
prerequisites, setup, and numbered test cases with permanent TC-IDs.

Navigation note: the Content area is a tab hub at `/content`
(`?tab=discover` = Discover, `?tab=my` = My Content, `?tab=import` = Import).
The old routes `/discover` + `/import` redirect. **My Lessons**, **Import a
lesson**, **Edit**, **Save as file** and **Combine into a set** all live under
the **My Content** tab (`?tab=my`). Backup + the AI key vault (KeyVault) are
under **Settings → Data**; the provider overview under **Settings → AI**;
content repos under **Settings → Data**.

For each manual test case: OK / BUG (screenshot + browser + description).

---

## Modular Test Plan Files

Each module below can be worked through independently. The detailed test cases
with steps, expected result and OK/BUG column live in the linked file.

| File | PRIO | Content | Issues |
|------|------|---------|--------|
| `backup/testplan-backup-acceptance.md` | 1 | Backup acceptance test (launch gate), restore, merge/reset, version check | #1087, #2050, #2171, #2064, #3787, #3827 |
| `docs/manual-tests/launcher/testplan-launcher-desktop.md` | 2 | Launcher Desktop: basics, port, port migration, states, uninstall, cleanup, Windows | #2069, #2167, #31, #3270, #3169 |
| `docs/manual-tests/content/testplan-content-quality.md` | 3 | Content quality (native speaker sample): translations, terminology, AI error correction | #2355, #2364 |
| `docs/manual-tests/ux/testplan-ux-learning-exercises-games.md` | 4 | Exercise types, test mode, learning modes, game mode (all subsections: mascot, sounds, tension, arcade, tickets, bonus lessons, juice) | #2882, #2872, #2494, #2317, #2371, #2372, #2443, #3168, #2991, #2392, #2391, #2444, #2453, #3237, #3174, #1693, #2319, #2844, #2849, #2861, #2875, #2957, #2878, #2893, #2887, #2906, #2907, #2888, #2889, #2890, #2876, #2874 |
| `docs/manual-tests/ux/testplan-ux-learning-settings-create.md` | 4 | Settings tabs, area bar + deep link, summary, correction round, Create-Lesson wizard, card image upload, lesson player UX, diagnosis probe, AI check, plugins | #2956, #2959, #2962, #3122, #2961, #2479, #2757, #2496, #3125, #2125, #2654, #2655, #2656, #3356, #3839, #1672, #1681, #1685, #2755, #1745, #2510, #2522, #2992, #1946, #2036, #1927, #1949, #2353, #2355, #2356, #1740, #2519, #1919, #1967, #1970, #1971, #2061, #1989, #1860, #1741, #1721, #1730, #1716, #1929, #1724, #2384, #1674, #1756, #1852, #1887, #2817, #1895, #2508, #1911, #2095, #2817, #3002, #3012, #3007, #3006, #2904, #3001, #3081, #2985, #3092, #3339, #3355, #1888, #2992, #3387, #3389, #2511, #3072, #1763, #1764, #1644, #3075, #3364, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4141 |
| `docs/manual-tests/ux/testplan-ux-learning-content-hub.md` | 4 | Content Hub, Discover, Dashboard, Diagnosis & Support, update protection, decommissioning, restore, download visibility, deletion, social sharing | #2793, #2796, #2792, #3171, #2807, #3031, #3124, #3575, #2811, #2813, #2789, #3804, #2320-#2324, #2329-#2331, #2333, #2336, #2337, #2359, #2123, #3020, #3023, #3076, #3792, #2128, #2188, #2161, #2160, #3451, #3403, #1709, #1719, #1731, #2064, #2065, #1651, #1652, #2558, #3075, #3361, #3365, #1921, #1635, #1649, #1727, #2037, #1808, #1824, #2782, #3060, #4148, #4249, #4276 |
| `docs/manual-tests/devices/testplan-ux-learning-devices-server.md` | 4 | Device-specific (iPhone, Android, Desktop PWA), themes, server mode, landing page, legal texts, docs site, selective data export, avatar gallery, repetition, runner shell (repeat/shuffle/endless/adaptive/repeat errors), AI features | #3377, #3806, #3436, #3812, #3840, #1896, #2693, #1765, #1769, #2512, #1569, #1928, #2666, #3760, #3805, #3765, #3782, #1357, #1873, #2266, #2409, #3113, #3807, #3139, #3878, #3802, #3843, #3854, #3858, #2840, #2848, #2862, #2850, #3170, #3169, #3499, #3196, #3224, #2761, #4137, #4169, #4170 |
| `docs/manual-tests/templates/testplan-template.md` | – | Template for new test plan files (structure, IDs, OK/BUG column) | – |

---

## Test Plan ID Rule

Every checkbox (`- [ ]`) carries a permanent case ID (`TC-XXXX`) and every suite
heading carries a suite ID (`TS-XXXX`). New IDs are assigned with
`python3 scripts/testplan_ids.py --assign`, never by hand. IDs are never reused
or renumbered. The IDs live in the modular files, not in this overview.

---

## PART B: Automated Tests

See the subsection "PART B: AUTOMATED TESTS (Reference)" at the end of the
original file (Vitest, Backend, Launcher, Accessibility, Visual Regression, CI
Gates). These tests run in CI or via `make test` and are listed here for
documentation only.

---

## Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with
  forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file is the consolidated overview entry. The detailed test cases live
in the modular files above. The previous unsplit version is no longer active.*
