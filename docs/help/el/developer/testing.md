# Δοκιμές

Η πειθαρχία δοκιμών του AdaptiveLearner επιβάλλεται από το
`make test` σε κάθε αλλαγή. Η στρατηγική είναι πυραμίδα: unit
στη βάση, integration στη μέση, E2E smoke στην κορυφή.

## Αριθμός δοκιμών

| Επίπεδο | Εργαλείο |
|---|---|
| Backend unit + integration | pytest ^9 |
| Plugin tests (όλα τα plugins) | pytest ^9 |
| Frontend unit + integration | Vitest 4 |
| E2E smoke | Playwright |
| Πύλη έκδοσης σε λειτουργία Dexie | Playwright |

Οι αριθμοί αυξάνονται σε κάθε έκδοση. Για να μην υπάρχουν διπλοί
αριθμοί που αποσυγχρονίζονται, αυτή η σελίδα ΔΕΝ γράφει σύνολο.
Το `docs/audits/current-coverage.md` είναι η μοναδική κανονική και
πάντα επίκαιρη πηγή για αριθμούς δοκιμών και κάλυψη. Τα plugins
είναι assessment, οι πάροχοι ΤΝ (anthropic / openai / gemini /
perplexity), session, tracking, tools, gamification, anki,
notebooklm, learning-repo, content-loader και missions.

## Ανάπτυξη οδηγούμενη από τεστ: η ροή εργασίας

Ό,τι ακολουθεί μετά από αυτή την ενότητα περιγράφει την υποδομή: ποιον
runner να καλέσεις, πώς να κάνεις mock, πού τρέχει τι στο CI. Αυτή η
ενότητα περιγράφει τη σειρά της δουλειάς. Ο δεσμευτικός κανόνας
βρίσκεται στον κατάλογο κανόνων του αποθετηρίου
(`.claude/rules/tdd.md` και η ενότητα Tests του
`.claude/rules/coding-standards.md`)· αυτή η σελίδα εξηγεί τη ροή και
περπατά έναν πραγματικό κύκλο. Όπου τα δύο διαφέρουν, κερδίζει ο
κατάλογος κανόνων.

Ο κύκλος είναι Red-Green-Refactor:

1. **RED** - γράψε ένα τεστ που περιγράφει την επιθυμητή συμπεριφορά και
   εκτέλεσέ το. Πρέπει να αποτύχει, και μάλιστα για τον αναμενόμενο
   λόγο.
2. **GREEN** - γράψε τον ελάχιστο κώδικα που το κάνει να περάσει. Τίποτα
   «για αργότερα».
3. **REFACTOR** - τακτοποίησε ονόματα, επαναλήψεις, μορφοποίηση. Τα τεστ
   μένουν πράσινα και δεν αλλάζουν.

### Πότε ισχύει η υποχρέωση

Σε κάθε αλλαγή με συμπεριφορά: μια νέα διαδρομή κώδικα, μια συνθήκη, ένας
υπολογισμός, μια επικύρωση, μια αντιστοίχιση. Οι διορθώσεις σφαλμάτων
είναι η αυστηρότερη περίπτωση: μια διόρθωση χωρίς ένα τεστ που πρώτα
απέτυχε δεν είναι αποδεδειγμένη διόρθωση. Το τεστ αναπαραγωγής γράφεται
πριν από τη διόρθωση και μένει μετά στο αποθετήριο ως προστασία από
επανεμφάνιση.

Δεν ισχύει για απλές μετονομασίες, για μηχανικά refactorings που
καλύπτονται ήδη από υπάρχοντα τεστ (η απόδειξη είναι ότι η σουίτα μένει
πράσινη), για μορφοποίηση, για διαμόρφωση χωρίς λογική ή για
τεκμηρίωση.

### Ένας πραγματικός κύκλος από αυτό το αποθετήριο

Το παράδειγμα είναι το βοηθητικό εργαλείο εκδόσεων `scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
με τη σουίτα του `backend/tests/test_bump_roadmap_header.py`. Επιλέχθηκε <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
επειδή η κόκκινη κατάστασή του είναι σαφής και δεν χρειάζεται γνώση του
τομέα: το module υπό δοκιμή δεν υπήρχε ακόμη, και η καθοριστική
περίπτωση σφάλματος είναι ένα αρχείο που λείπει.

Το εργαλείο και η σουίτα του αφαιρέθηκαν στις 2026-12-15, όταν το
`STATUS.md` έγινε το ένα σημείο για την κατάσταση του έργου και οι
χρονολογημένες κεφαλίδες του roadmap έφυγαν. Ο κύκλος παρακάτω μένει
όπως ήταν: δείχνει τα βήματα, που δεν εξαρτώνται από το αν το εργαλείο
υπάρχει ακόμη.

**Τι έπρεπε να φτιαχτεί**, σε δύο προτάσεις: τα `docs/ROADMAP.md` και
`docs/backlog.md` ξεκινούν με μια χρονολογημένη καταχώριση "Current
state" σε πρόζα, που είχε μείνει παλιά για πέντε εκδόσεις στη σειρά. Το
εργαλείο βάζει μπροστά την κυκλοφορημένη έκδοση ως νέα καταχώριση (με
περίληψη από τις σημειώσεις έκδοσης), μεταφέρει την προηγούμενη
καταχώριση στην αλυσίδα των παλαιότερων και πρέπει να αρνείται ηχηρά όταν
λείπει το αρχείο σημειώσεων έκδοσης ή η άγκυρα της κεφαλίδας.

**Πρώτα το τεστ.** Το fixture χτίζει την πραγματική μορφή του αποθετηρίου
στο `tmp_path` (ένα `backend/pyproject.toml` με την κανονική έκδοση, τα
δύο αρχεία με τις κεφαλίδες, ένα αρχείο σημειώσεων έκδοσης), και τα τεστ
οδηγούν το σημείο εισόδου CLI, όχι εσωτερικές συναρτήσεις:

```python
@pytest.fixture()
def fake_repo(tmp_path: Path) -> Path:
    """Build a minimal repo layout the script operates on."""
    (tmp_path / "backend").mkdir()
    (tmp_path / "backend" / "pyproject.toml").write_text(
        '[tool.poetry]\nname = "adaptive_learner"\nversion = "2.7.0"\n',
        encoding="utf-8",
    )
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "ROADMAP.md").write_text(ROADMAP_TEMPLATE, encoding="utf-8")
    (docs / "backlog.md").write_text(BACKLOG_TEMPLATE, encoding="utf-8")
    releases = tmp_path / "changelog" / "releases"
    releases.mkdir(parents=True)
    (releases / "v2.7.0.md").write_text(CHANGELOG_BODY, encoding="utf-8")
    return tmp_path


def test_bump_prepends_current_state_and_demotes_prior_when_stale(
    fake_repo: Path,
) -> None:
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 0

    roadmap = (fake_repo / "docs" / "ROADMAP.md").read_text(encoding="utf-8")
    assert roadmap.count("Current state:") == 1
    assert "Current state: **v2.7.0 (released 2026-07-30 - " in roadmap
    assert (
        "see changelog/releases/v2.7.0.md).** Recent prior: **v2.6.1 (released 2026-07-24"
        in roadmap
    )
    assert "Recent prior: **v2.6.0" in roadmap
```

Η περίπτωση σφάλματος για την οποία υπάρχει το εργαλείο: το αρχείο
σημειώσεων έκδοσης λείπει, οπότε η εκτέλεση πρέπει να αποτύχει αντί να
γράψει μια μισή αλήθεια στις κεφαλίδες.

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

Το αρχείο έχει συνολικά έξι τεστ· τα άλλα τέσσερα καλύπτουν την
επαναληψιμότητα στην κανονική έκδοση, μια άγκυρα κεφαλίδας που λείπει,
την εξαγωγή της αρχικής περίληψης και το `--dry-run` που δεν γράφει
τίποτα. Για την πλήρη εικόνα διάβασε το ίδιο το αρχείο.

**Η κόκκινη εκτέλεση.** Πριν υπάρξει έστω και μία γραμμή υλοποίησης:

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

(Η κομμένη γραμμή είναι η ίδια η έξοδος `-q` του pytest, χωρίς
επεξεργασία.)

**Γιατί αυτό είναι το πιο σημαντικό βήμα.** Ένα τεστ που δεν ήταν ποτέ
κόκκινο δεν αποδεικνύει τίποτα για αυτό που ελέγχει. Μπορεί να είναι
πράσινο επειδή κάνει τη λάθος ερώτηση, επειδή δεν φτάνει ποτέ στον κώδικα
ή επειδή το fixture του δεν περιέχει τίποτα. Αυτό το αποθετήριο έχει
πληρώσει αυτό το μάθημα πάνω από μία φορά:

- Πέντε συνεχόμενες «διορθωμένες» εκδόσεις του
  backup (#49, #57, #64, #115, #117) κυκλοφόρησαν η καθεμία με unit tests που περνούσαν, και
  καμία δεν έδωσε έναν λειτουργικό κύκλο εξαγωγής/εισαγωγής στην
  πραγματική εφαρμογή. Πράσινα και λάθος: τα τεστ έκαναν μια ερώτηση που
  τα πραγματικά δεδομένα δεν έκαναν ποτέ. Αυτή η ιστορία είναι ο λόγος
  που υπάρχει η χειροκίνητη πύλη πλήρους κύκλου του backup
  (BACKUP-AKZEPTANZTEST στο `.claude/rules/quality-checks.md`).
- Το μαντείο διαθεσιμότητας περιεχομένου (#1816 / #1818) ήταν πράσινο με
  χειροποίητα fixtures `{source, id}` που κωδικοποιούσαν την υπόθεση του
  ίδιου του συγγραφέα για το τι επιστρέφει το `listSets`. Απέναντι στην
  πραγματική μορφή `ContentSetEntry` η υπόθεση ήταν λάθος στη λειτουργία
  API· module και τεστ ήταν μαζί πράσινα και λάθος. Αυτή είναι η πιο
  συνηθισμένη παγίδα: να φτιάχνεις το fixture ώστε να ταιριάζει στο τεστ,
  αντί να αντιγράφεις την πραγματική μορφή των δεδομένων στο fixture.

Μια σημείωση για την ποιότητα ενός κόκκινου: το σφάλμα collection παραπάνω
είναι αποδεκτό μόνο επειδή το module υπό δοκιμή δεν υπήρχε καθόλου. Για
ένα ολοκαίνουργιο αρχείο, το «δεν γίνεται import» είναι ο αναμενόμενος
λόγος. Από τη στιγμή που υπάρχει το module, κάθε τεστ πρέπει να
αποτυγχάνει για τον δικό του λόγο: το τεστ με το changelog που λείπει
γίνεται κόκκινο μέσω του `exit_code == 1`, όχι μέσω ενός σφάλματος import.
Ένα τεστ που είναι κόκκινο εξαιτίας ενός τυπογραφικού λάθους σε import
δεν έχει αποδείξει τίποτα.

**Ο κώδικας που το κάνει πράσινο**, στην πρώτη του έκδοση. Ο πυρήνας είναι
μια αντικατάσταση με άγκυρα και ένας έλεγχος στο σημείο εισόδου που
αποτυγχάνει ηχηρά:

```python
ROADMAP_ANCHOR = re.compile(r"Current state: \*\*v(\d+\.\d+\.\d+) \(released ")


def bump_roadmap(text: str, version: str, date: str, summary: str) -> str | None:
    """Prepend the new Current-state entry; None when already current."""
    match = ROADMAP_ANCHOR.search(text)
    if match is None:
        raise ValueError("ROADMAP.md: 'Current state: **vX.Y.Z (released' anchor not found")
    if match.group(1) == version:
        return None
    new_entry = (
        f"Current state: **v{version} (released {date} - {summary} "
        f"see changelog/releases/v{version}.md).** "
        f"Recent prior: **v{match.group(1)} (released "
    )
    return text.replace(match.group(0), new_entry, 1)
```

```python
    changelog_path = repo_root / "changelog" / "releases" / f"v{version}.md"
    if not changelog_path.exists():
        print(f"ERROR: {changelog_path} not found - draft the release notes first")
        return 1
```

**Η πράσινη εκτέλεση:**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**Η τακτοποίηση μετά.** Σε αυτόν τον κύκλο ήταν καθαρά μηχανική: το
`ruff format` αναμορφοποίησε το νέο αρχείο τεστ πριν από το commit
("1 file reformatted"), χωρίς αλλαγή λογικής, και η σουίτα έμεινε
πράσινη. Όταν χρειάζεται πραγματικό refactoring (ονόματα, εξαγωγή,
αφαίρεση επαναλήψεων), ισχύει η ίδια συμφωνία: τα τεστ δεν αλλάζουν και
είναι πράσινα πριν και μετά.

### Εκτέλεση του κύκλου σε αυτό το έργο

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # ο γρήγορος βρόχος
make test                                                     # η πλήρης πύλη πριν από το commit
```

Το αντίστοιχο του γρήγορου βρόχου στο frontend είναι
`cd frontend && bunx vitest run src/path/to/file.test.tsx`. Τα
pre-commit hooks δεν τρέχουν τεστ, οπότε τρέξε εσύ το `make test`: πρέπει
να είναι πράσινο μετά από κάθε αλλαγή.

## Backend pytest

```bash
make test-backend      # όλα τα tests του backend
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

Τα τεστ βρίσκονται στο `backend/tests/`. Τα fixtures στο
`conftest.py` παρέχουν νέα in-memory SQLite DB ανά τεστ, το
`TestClient` και έναν mocked plugin manager. Η απομόνωση τεστ
είναι αυστηρή - το `ADAPTIVE_LEARNER_TEST=1` ορίζεται πριν από
οποιαδήποτε εισαγωγή `app.*`.

## Plugin tests

Κάθε plugin έχει τον δικό του κατάλογο `tests/`:

```bash
make test-plugins              # κάθε plugin
make test-plugin-session       # μόνο ένα
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

Τα plugin tests δεν φορτώνουν την εφαρμογή FastAPI - ασκούν τα
modules του plugin σε απομόνωση. Χρησιμοποίησε mock στον
`pluggy.PluginManager` κατά τη δοκιμή εκτέλεσης hooks.

## Frontend Vitest

```bash
make test-frontend                # τρέχει το Vitest από το frontend/
cd frontend && bunx vitest         # watch mode
cd frontend && bunx vitest run src/storage/  # ένας κατάλογος
```

Τρέξε το Vitest από το `frontend/` (η διαμόρφωσή του βρίσκεται στο
`frontend/vite.config.ts`) ή μέσω `make test-frontend`. Από τη ρίζα του
αποθετηρίου η διαμόρφωση δεν βρίσκεται, χρησιμοποιείται το περιβάλλον
`node` και τα τεστ που αγγίζουν το DOM αποτυγχάνουν με
`ReferenceError: document is not defined`.

Τα τεστ βρίσκονται δίπλα στον πηγαίο κώδικα: `Component.test.tsx`
δίπλα στο `Component.tsx`. Το happy-dom είναι το περιβάλλον·
React 19 + RTL. Ο έλεγχος ισοτιμίας i18n (11 γλώσσες), ο έλεγχος
ισοτιμίας των tokens θεμάτων και ο έλεγχος «κανένα καρφωτό χρώμα» των
design tokens τρέχουν ως τεστ Vitest μέσα στην ίδια σουίτα.

## Πρότυπα mock

**Πάροχοι ΤΝ**: mock στο `global.fetch` και assert στο URL,
headers, body:

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb**: στην κορυφή κάθε αρχείου Dexie test:

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

Κάθε τεστ παίρνει φρέσκο in-memory IndexedDB - χωρίς διαρροές.

**Mock api/client.ts** (παλαιότερες σελίδες):

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

Η σελίδα εισάγει `getStorage()`, που αναθέτει σε ApiStorage, που
αναθέτει σε `api.*`. Το mock κόβει στο επίπεδο `api.*` και
εκτελείται ακόμα μέσω της στοίβας storage.

## Playwright E2E

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # διαδραστικό
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

Τα smoke specs καλύπτουν τις κρίσιμες διαδρομές χρήστη:

- Επιλογέας γλώσσας landing + φόρμα onboarding
- Αξιολόγηση 12 ερωτήσεις + render radar
- Εκκίνηση + τέλος + βαθμολόγηση συνεδρίας
- Γλώσσα Ρυθμίσεων + API key
- Δημιουργία Curriculum
- Mobile viewports (iPhone SE, iPhone 14, Pixel 7, iPad)

Τα specs χρησιμοποιούν μόνο selectors `data-testid` - χωρίς
εύθραυστα CSS selectors. Τα smoke specs ΔΕΝ βρίσκονται στη
διαδρομή `make test`· ξεκινούν δικούς τους servers σε δικές
τους θύρες και δεν χρειάζονται τρέχουσα εφαρμογή. Ένα τρέχον
`make dev` μένει ανέγγιχτο.

Εκτός από το `e2e/smoke/`, το δέντρο `e2e/` έχει τρεις ακόμη οικογένειες
specs:

- `e2e/dexie/` - η πύλη έκδοσης της λειτουργίας Dexie. Χτίζει το
  frontend με `VITE_STORAGE_MODE=dexie` (η μορφή του GitHub Pages, χωρίς
  backend) και περνά από κάθε route που φτάνει η πλοήγηση· κάθε toast
  σφάλματος ή κατάρρευση σελίδας την κάνει να αποτύχει, όπως και
  περισσότερα παραλειφθέντα τεστ από όσα επιτρέπει το
  `e2e/.runtime-skip-budget.json` για τη σουίτα (ένα spec που δεν φτάνει
  στην επιφάνειά του παραλείπεται κατά την εκτέλεση). Τρέξε την με
  `make test-dexie-smoke`.
- `e2e/visual/` - specs οπτικής παλινδρόμησης με baselines.
- `e2e/manual-automation/` - αυτοματοποίηση του χειροκίνητου πλάνου
  δοκιμών με Playwright.

## Κάλυψη

```bash
make test-coverage   # opt-in· αργό + θερμικά επιβαρυντικό
```

Η κάλυψη είναι αναφορά, όχι πύλη merge, οπότε δεν τρέχει σε PRs. Το
workflow `coverage.yml` τρέχει κάθε νύχτα (και κατόπιν dispatch)·
κατέβασε τα artifacts:

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

Κάθε plugin έχει δικό του artifact `<plugin-dir>-coverage`, για
παράδειγμα
`gh run download --name adaptive-learner-plugin-session-coverage`· ένα
νέο plugin καλύπτεται χωρίς αλλαγή του workflow.

Στόχοι ανά `.claude/rules/quality-checks.md`:

- Services + business logic: ελάχ. 95%
- API endpoints: ελάχ. 90%
- Frontend components με λογική: ελάχ. 85%
- Hooks + utilities: ελάχ. 95%

Συνολικά: 85-95% σε επίπεδο έργου.

## Pre-commit

```bash
cd backend && poetry run pre-commit install
```

Τα hooks βρίσκονται στο `.pre-commit-config.yaml`, για παράδειγμα
ruff check (auto-fix) και ruff format, έλεγχοι για κενά, YAML, JSON
και merge conflicts, το ESLint του frontend, οι έλεγχοι τεκμηρίωσης
(ratchet υποκατάστατων umlaut, αναφορές τεκμηρίωσης) και το
`plugin-lock-paired-with-pyproject` (μπλοκάρει): τρέχει
`poetry check --lock` για κάθε plugin του οποίου το `pyproject.toml`
ή το `poetry.lock` εμπλέκεται και αποτυγχάνει όταν οι εξαρτήσεις
άλλαξαν από τότε που γράφτηκε το lock· τρέχει επίσης στο pre-commit
job του CI σε όλα τα αρχεία. Σε αυτό το job το hook `eslint`
παραλείπεται (το job των frontend tests τρέχει το ESLint με
εγκατεστημένες εξαρτήσεις). Το Prettier δεν είναι hook: το
`bun run format:check` τρέχει στο job των frontend tests και
μπλοκάρει από την εφάπαξ αναμορφοποίηση του #3270.

## CI

Το CI χωρίζεται σε δύο βαθμίδες: οι πύλες ορθότητας τρέχουν σε κάθε
PR (πρέπει να περάσουν για να γίνει merge), ενώ οι ακριβές ή
μόνο-προειδοποιητικές σουίτες τρέχουν στη νυχτερινή βάρδια και κατά
την κυκλοφορία (release).

Το `.github/workflows/ci.yml` τρέχει σε push στο `develop` / `main`
και σε κάθε PR (Python 3.12):

1. Backend tests (pytest)
2. Plugin tests (`make test-plugins`, όλα μέσω του backend venv)
3. Frontend: `tsc --noEmit`, ESLint (`--max-warnings 0`), έλεγχος
   κυκλικών εξαρτήσεων, Stylelint, Vitest, `vite build`,
   `bun audit --audit-level=high` (μπλοκάρει σε ευρήματα υψηλής και
   κρίσιμης σοβαρότητας). Μια ειδοποίηση χωρίς διορθωμένη έκδοση που
   φτάνει μόνο σε μια εξάρτηση ανάπτυξης εξαιρείται με το ID της στο
   `frontend/audit-ignore.txt`: ένα ID ανά γραμμή, με ένα σχόλιο από
   πάνω που δίνει τον λόγο και πότε φεύγει η καταχώριση. Το
   `make check-security` διαβάζει την ίδια λίστα· το
   `security-scan.yml` μένει χωρίς φίλτρο.
4. Pre-commit hooks σε όλα τα αρχεία
5. Backend ruff + mypy + pip-audit
6. Ελεγκτής απόκλισης τεκμηρίωσης (`verify_docs.py` + συγχρονισμός
   mkdocs-nav)

**Test Impact Analysis (#615):** σε ένα PR τρέχουν μόνο τα
επηρεαζόμενα τεστ - `vitest run --changed origin/<base>` και
`pytest --testmon`. Τα push στο `develop` / `main`, οι νυχτερινές
εκτελέσεις και οι εκτελέσεις release τρέχουν πάντα την ΠΛΗΡΗ σουίτα.
Η μετάπτωση στην πλήρη σουίτα είναι αυτόματη (μη επιλύσιμο base ref ή
αστοχία της cache του testmon).
Και η πρώτη εκτέλεση ενός PR είναι επιλεκτική: διαβάζει τα δεδομένα του testmon που γράφει το job `testmon-seed` σε κάθε push στο `develop` (#3901).

Περισσότερες πύλες PR ζουν σε δικά τους workflows:

- `complexity-check.yml` - η πύλη ratchet πολυπλοκότητας
  (`make check-complexity-gate`, radon για Python + ESLint complexity
  για TS). Είναι ratchet πάνω σε baseline: αποτυγχάνει μόνο σε ΝΕΟΥΣ ή
  επιδεινωμένους παραβάτες σε σχέση με το `.complexity-baseline`, οπότε
  μπλοκάρει τη νέα πολυπλοκότητα χωρίς να επιβάλλει σάρωση του
  προϋπάρχοντος χρέους. Η πλήρης, μόνο-προειδοποιητική αναφορά
  πολυπλοκότητας τρέχει νυχτερινά. Στο ίδιο job τρέχει ο έλεγχος
  μεγέθους φακέλων (`scripts/check-folder-size.sh` έναντι του
  `.dirsize-baseline`)· τοπικά `make check-folder-size` ή ως μέρος
  του `make ci`.
- `cohesion-check.yml` - ο έλεγχος μεγέθους αρχείων (πύλη έναντι
  του `.filesize-whitelist`) συν δύο πύλες ονομάτων κλάσεων: νεκρά
  ονόματα κλάσεων CSS (`check-dead-classnames.py` έναντι του
  `.dead-classnames-baseline`) και η **πύλη unstyled-className**
  (`--unstyled`, ratchet έναντι του
  `.unstyled-classnames-baseline`) - ένα `className` του οποίου
  όλα τα tokens είναι νεκρά μπλοκάρει το PR.
- `visual-baseline-gate.yml` - ένα PR που αλλάζει οπτικά κρίσιμες
  διαδρομές (Lesson-components, exercise renderers, αρχεία
  theme/CSS) πρέπει να φέρνει τα επηρεαζόμενα baseline screenshots
  στο ίδιο PR· escape label `visual-baselines-unaffected` για
  αποδεδειγμένα αδρανείς αλλαγές.
- `testid-reference-gate.yml` - αν ένα PR αφαιρεί ή μετονομάζει
  ένα `data-testid` που ένα E2E spec αναφέρει στατικά (σε μια
  έντονα ορατή για τον χρήστη επιφάνεια) χωρίς να αγγίξει το spec,
  η πύλη αποτυγχάνει (`make check-testid-refs`)· escape label
  `testid-refs-unaffected`.

**Νυχτερινή βάρδια / Release (όχι σε PRs):**

- `docker-build-smoke.yml` - build-only smoke των production
  compose images (η διαδρομή launcher / install.sh), σε `release/**`,
  εβδομαδιαία και κατόπιν dispatch, όχι σε PRs (#4048)· τοπικά
  `make docker-build-smoke`.
- `dexie-smoke.yml` - η πύλη E2E της λειτουργίας Dexie: καθημερινά,
  σε `release/**`, κατόπιν dispatch και μέσα στο `make release-test`,
  όχι σε PRs (#4048). Μια αλλαγή που αγγίζει ό,τι μετράει η πύλη
  παίρνει πριν από το merge μια εκτέλεση που ξεκινά με dispatch στο
  branch της (`gh workflow run dexie-smoke.yml --ref <branch>`)·
  το `scripts/dexie_smoke_affected.py --base origin/develop` λέει αν
  την αφορά. Τοπικά `make test-dexie-smoke`.
- `backup-e2e.yml` - μόνο κατόπιν dispatch (#4048)· εκτελεί κάθε
  `e2e/dexie/backup-*.spec.ts`, μαζί με τον κύκλο export/import για
  όλους τους πίνακες του backup. Τα ίδια specs τρέχουν και στο
  νυχτερινό και στο release Dexie smoke. Για αλλαγή που αγγίζει μια
  διαδρομή backup, ξεκίνα το με dispatch στο branch του PR
  (`gh workflow run backup-e2e.yml --ref <branch>`).
- `coverage.yml` - αναφορά κάλυψης (καθημερινά + dispatch)
- `security-scan.yml` - pip-audit / bun audit / bandit (εβδομαδιαία +
  σε `release/**` + dispatch· μόνο προειδοποιητικό)
- `content-stats.yml` - απόκλιση στατιστικών περιεχομένου έναντι ενός
  φρέσκου checkout του αποθετηρίου περιεχομένου (καθημερινά +
  dispatch)
- `mutation-frontend.yml` - Stryker mutation testing (νυχτερινά
  πίσω από τη μεταβλητή repo `ENABLE_NIGHTLY_MUTATION` + dispatch·
  κάθε εκτέλεση μεταλλάσσει μία φέτα των αρχείων, ώστε ο γύρος να
  χωρά στο χρονικό όριο του job)· το mutation testing του backend
  χρησιμοποιεί mutmut
- `webkit-gate.yml` - η πύλη layout με πραγματική μηχανή WebKit
  (κλάσεις σφαλμάτων iOS/Safari που οι πύλες Chromium δομικά δεν
  μπορούν να δουν), καθημερινά πίσω από τη μεταβλητή repo
  `ENABLE_NIGHTLY_WEBKIT`, πάντα σε `release/**` και κατόπιν
  dispatch
- `visual-regression.yml` - η μήτρα των οπτικών baselines
  (καθημερινά + dispatch· με `update_baselines=true` τα baselines
  ξανααποδίδονται στο CI και ανεβαίνουν ως artifact)
- `visual-baseline-sync.yml` - service workflow: αποδίδει τα
  baselines στο CI και τα κάνει push ως commit στο branch του PR
  (label `refresh-visual-baselines`, ή dispatch με αριθμό PR) - η
  εξέταση των εικόνων πριν από το merge παραμένει υποχρεωτική
- `smoke-nightly.yml` - νυχτερινή εκτέλεση του smoke για mobile
  viewports· τα ευρήματα καταλήγουν σε ένα συγκεντρωτικό issue
- `unused-catalog-keys.yml` - νυχτερινή αναφορά για κλειδιά
  καταλόγου χωρίς καταναλωτή, παλαιότερα από το παράθυρο
  προετοιμασίας (`AGE_DAYS` στο
  `frontend/src/i18n/unused-catalog-keys.ts`), σε ένα συγκεντρωτικό
  issue· κάθε κλειδί εκεί είναι υποψήφιο και ελέγχεται ένα-ένα πριν
  διαγραφεί
- `unknown-reads.yml` - νυχτερινή αναφορά για αρχεία του αποθετηρίου
  που ανοίγει ένα backend test, ενώ ένα pull request που τα αλλάζει δεν
  θα εκτελούσε αυτό το test (`scripts/report_unknown_reads.py`), σε ένα
  συγκεντρωτικό issue

Το `.github/workflows/release-gate.yml` τρέχει σε tag pushes:
επαληθεύει ότι τα version pins είναι συγχρονισμένα σε όλα τα αρχεία
που φέρουν έκδοση (χωρίς απόκλιση), ότι τα lockfiles των plugins
ταιριάζουν και ότι τα αναγεννώμενα artifacts είναι ενημερωμένα.

## Χειροκίνητο πλάνο δοκιμών

Ό,τι δεν καλύπτει η αυτοματοποίηση (διάταξη, αναγνωσιμότητα, χειρισμός
αφής, αντίθεση θεμάτων) ελέγχεται με μια χειροκίνητη λίστα πριν από κάθε
μεγαλύτερη έκδοση:
[MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md).
