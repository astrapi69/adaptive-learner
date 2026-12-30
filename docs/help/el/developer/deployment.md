# Ανάπτυξη

Τέσσερις λειτουργίες ανάπτυξης παρέχονται:

| Λειτουργία | Πού | Backend | Κλήσεις ΤΝ | Πηγή κλειδιού |
|---|---|---|---|---|
| Τοπική ανάπτυξη | `make dev` | FastAPI στο :18001 | Πλευρά διακομιστή | env / secrets.yaml / DB |
| GitHub Pages | `astrapi69.github.io/adaptive-learner/` | Κανένα (Dexie) | Απευθείας browser | DB (IndexedDB) |
| Desktop launcher | Binary PyInstaller (βασισμένο σε Docker) | FastAPI σε Docker container | Πλευρά διακομιστή | `.env` (αυτόματη δημιουργία) / UI Ρυθμίσεων |
| Docker | Docker Compose self-host | FastAPI σε container | Πλευρά διακομιστή | env / UI Ρυθμίσεων |

## Τοπική ανάπτυξη

```bash
make dev
```

Εκκινεί το backend (FastAPI + uvicorn `--reload`) στη θύρα 18001
και το frontend (Vite dev server) στη θύρα 15174 παράλληλα.
Πάτησε Ctrl-C μία φορά για να σταματήσουν και τα δύο.

Και οι δύο θύρες ρυθμίζονται: παράκαμψε τα `ADAPTIVE_LEARNER_PORT`
(backend) και `ADAPTIVE_LEARNER_FRONTEND_PORT` (frontend) στο
περιβάλλον, ή δώσε `make BACKEND_PORT=… FRONTEND_PORT=… dev`.
Οι προεπιλογές (18001 / 15174) είναι σκόπιμα μη τυπικές, ώστε το
Adaptive Learner να συνυπάρχει με άλλα έργα που χρησιμοποιούν ήδη τις
8000 / 5173.

Το Vite proxy του frontend προωθεί `/api/*` στο backend, οπότε
το frontend χρησιμοποιεί πάντα `/api` ως base URL - δεν χρειάζεται
διαμόρφωση CORS για τοπική ανάπτυξη.

Για λειτουργία παρασκηνίου:

```bash
make dev-bg     # αποσυνδεδεμένο
make dev-down   # διακοπή
```

## GitHub Pages (μόνο Dexie)

Το `.github/workflows/deploy-gh-pages.yml` χτίζει το frontend με:

- `VITE_BASE="/adaptive-learner/"` - προθεματίζει κάθε URL asset
  για τη διαδρομή Pages ανά repo.
- `VITE_STORAGE_MODE="dexie"` - καρφώνει το DexieStorage ως
  προεπιλεγμένη λειτουργία.
- `VITE_API_BASE=""` - κανένα backend στο οποίο να δείχνει.

Το workflow τρέχει σε κάθε push στο `main` (το branch εκδόσεων στο
gitflow) και σε χειροκίνητη εντολή. Μετά το build αντιγράφει `dist/index.html` σε
`dist/404.html` για την εναλλακτική του SPA-router, στη συνέχεια
χρησιμοποιεί `actions/upload-pages-artifact@v5` + `actions/deploy-pages@v5`
για δημοσίευση.

Το αποτέλεσμα είναι ένα πλήρως στατικό build χωρίς backend: το
DexieStorage κρατά τα κανονικά δεδομένα στο IndexedDB, οι κλήσεις ΤΝ
πάνε απευθείας από τον browser στον πάροχο, και το περιεχόμενο των
μαθημάτων είναι ενσωματωμένο στο build, ώστε ο ιστότοπος να λειτουργεί
εκτός σύνδεσης.

Το GitHub Pages δεν επιτρέπει σε έναν ιστότοπο να ορίσει δικά του
HTTP headers, γι' αυτό το build του Pages φέρνει τη δική του
πολιτική: το `frontend/index.html` ορίζει μέσω `<meta>` μια
Content-Security-Policy που περιορίζει τις εικόνες και τα μέσα σε
λίγες πηγές, για παράδειγμα το ίδιο origin και το
`https://raw.githubusercontent.com` (η ακριβής τιμή βρίσκεται στο
αρχείο), καθώς και την πολιτική referrer `no-referrer`. Η λειτουργία
API στέλνει τα ίδια `img-src`/`media-src` ως headers
(`backend/app/frontend_static.py`). Αν μια δυνατότητα της εφαρμογής
φορτώνει εικόνες ή μέσα από έναν host που η πολιτική δεν αναφέρει,
ο browser το μπλοκάρει, τόσο στο build του Pages όσο και στη
λειτουργία API. Πριν από το upload, το
`scripts/check_external_hosts.py` ελέγχει το χτισμένο site
τεκμηρίωσης για πόρους τρίτων.

Το URL του site είναι `https://astrapi69.github.io/adaptive-learner/`.
Χρήστες με custom domain προσθέτουν αρχείο `CNAME` στο `frontend/public/`
με το όνομα domain· η Pages routing του GitHub που γνωρίζει domain
αναλαμβάνει τα υπόλοιπα.

## Docker Compose (πλήρης στοίβα)

Υπάρχουν δύο αρχεία compose:

- `docker-compose.yml` (ανάπτυξη): προσαρτά το δέντρο του πηγαίου
  κώδικα, τρέχει uvicorn `--reload` και τον Vite dev server και
  δημοσιεύει τις θύρες ανάπτυξης (backend
  `${ADAPTIVE_LEARNER_PORT:-18001}`, frontend
  `${ADAPTIVE_LEARNER_FRONTEND_PORT:-15174}`).
- `docker-compose.prod.yml` (παραγωγή), που χρησιμοποιεί το `make prod`:

```bash
make prod        # docker compose up -d
make prod-down   # docker compose down
```

Το `docker-compose.prod.yml` περιλαμβάνει **έναν μόνο service,
`app`** (ένα container από το #2058 - δεν υπάρχει nginx ούτε
ξεχωριστό frontend container):

- **FastAPI (image Python 3.12-slim)** σερβίρει ΚΑΙ τα χτισμένα
  frontend statics (το SPA fallback, το όριο σώματος 50M και το gzip
  ζουν ως middleware - ό,τι έκανε το καταργημένο nginx service) ΚΑΙ το
  `/api/*`, με `--workers 2` στην εσωτερική θύρα
  `${ADAPTIVE_LEARNER_BACKEND_PORT:-8000}`. Η εσωτερική θύρα είναι
  λεπτομέρεια υλοποίησης, αποσυνδεδεμένη από αυτήν που δημοσιεύεται
  στον host.
- Η δημοσιευμένη θύρα στον host είναι
  `${ADAPTIVE_LEARNER_BIND_ADDRESS:-127.0.0.1}:${ADAPTIVE_LEARNER_PUBLIC_PORT:-8501}`,
  συνδεδεμένη κατευθείαν με τη θύρα του backend - αυτή είναι η
  διεύθυνση που ανοίγει ο χρήστης στον browser. Loopback από
  προεπιλογή· δες το `ADAPTIVE_LEARNER_BIND_ADDRESS` παρακάτω πριν την
  εκθέσεις.
- **Ένα επώνυμο volume `adaptive-learner-data`** προσαρτημένο στο
  `/app/data` (ορίζεται μέσω `ADAPTIVE_LEARNER_DATA_DIR`) που επιβιώνει
  από rebuilds του container. Η DB βρίσκεται στο
  `$DATA_DIR/adaptive_learner.db` και τα uploads στο
  `$DATA_DIR/uploads/`.

Το image τρέχει ως **χρήστης χωρίς δικαιώματα root**
(`adaptive_learner`, δημιουργείται στο `backend/Dockerfile`).

Τα `install.sh` και `install.ps1` είναι οι curl-pipe installers
για τελικούς χρήστες - κλωνοποιούν το tagged release (λήψη tarball
ως εναλλακτική χωρίς git), ρυθμίζουν το
`ADAPTIVE_LEARNER_SECRET_KEY` και εκτελούν `docker compose up`.
Το `start.sh` είναι το αντίστοιχο τοπικό σημείο εισόδου: ελέγχει το
Docker, δημιουργεί ένα τυχαίο μυστικό στο `.env` από το `.env.example`
όταν δεν υπάρχει `.env`, και μετά ανεβάζει τη στοίβα παραγωγής.

Τα installers αναγεννιούνται κατά τον χρόνο release από
`install.sh.template` / `install.ps1.template` συν την έκδοση του
`backend/pyproject.toml` (δες `scripts/sync_versions.py`).
Μην επεξεργάζεσαι τα παραγόμενα αρχεία απευθείας.

## Διαμόρφωση για παραγωγή

Τέσσερα πράγματα έχουν σημασία για την παραγωγή:

1. **`ADAPTIVE_LEARNER_SECRET_KEY`**: πρέπει να είναι σταθερό κλειδί
   Fernet. Παράγαγέ το μία φορά, αποθήκευσέ το ασφαλώς (HashiCorp
   Vault, AWS Secrets Manager, σφραγισμένο `.env`). Η απώλειά του
   σημαίνει ότι όλα τα κρυπτογραφημένα API keys καθίστανται μη
   αναγνώσιμα. Η εφαρμογή αποτυγχάνει σκληρά κατά την εκκίνηση αν
   δεν είναι ορισμένο (χωρίς σιωπηλή προεπιλογή). Για τη στοίβα
   Docker, το `start.sh` / ο launcher δημιουργεί αυτόματα ένα τυχαίο
   κλειδί στο `.env` στην πρώτη εκτέλεση, όταν δεν υπάρχει.
2. **`ADAPTIVE_LEARNER_CORS_ORIGINS`**: λίστα επιτρεπόμενων origins
   χωρισμένη με κόμματα. Η προεπιλογή είναι επιτρεπτική· σφίξε
   την για παραγωγή.
3. **`ADAPTIVE_LEARNER_DEBUG`**: άφησε χωρίς ορισμό / false στην
   παραγωγή. Η λειτουργία debug εκθέτει stack traces στις
   αποκρίσεις σφαλμάτων.
4. **`ADAPTIVE_LEARNER_BIND_ADDRESS`**: προεπιλογή `127.0.0.1`,
   ώστε η δημοσιευμένη θύρα να είναι προσβάσιμη μόνο από τον ίδιο
   τον host. Η εφαρμογή δεν έχει πιστοποίηση - δέσε `0.0.0.0` μόνο
   συνειδητά, και μόνο σε αξιόπιστο δίκτυο ή πίσω από δικό σου
   στρώμα auth (reverse proxy με basic auth, VPN).

Για containers, οι μεταβλητές περιβάλλοντος είναι το ιδιωματικό
κανάλι έγχυσης. Η επικάλυψη `~/.config/adaptive_learner/secrets.yaml`
προορίζεται για desktop / launcher· μπορείς να τη bind-mount-αρεις
μέσα σε container αν προτιμάς ένα αρχείο διαμόρφωσης αντί για
πολλές μεταβλητές.

## Desktop launcher (διαπλατφορμικός, βασισμένος σε Docker)

Το `launcher/` είναι ένας desktop launcher ενός binary,
βασισμένος σε PyInstaller. **Δεν** είναι ενσωματωμένος server -
είναι ένα λεπτό περίβλημα γύρω από τη δημοσιευμένη μηχανή
`docker-app-launcher`, διαμορφωμένο μέσω `launcher/launcher.json`.
Η διανεμόμενη διαμόρφωση τρέχει σε **λειτουργία image**
(`deployment_mode: "image"`): ο launcher τραβά το έτοιμο,
επαληθευμένο image της έκδοσης
(`ghcr.io/astrapi69/adaptive-learner:<version>`, καρφιτσωμένο στην
ενσωματωμένη έκδοση της εφαρμογής) και το εκκινεί ως Docker
container - τίποτα δεν χτίζεται, δεν κατεβαίνει ως πηγαίος κώδικας ούτε
εξάγεται τοπικά. Η ροή είναι σκόπιμα γραμμική:

1. Έλεγχος ότι το Docker είναι εγκατεστημένο και τρέχει (αλλιώς σαφείς
   διάλογοι σφάλματος καθοδηγούν τον χρήστη να το
   εγκαταστήσει/ξεκινήσει).
2. Λήψη του καρφιτσωμένου image της έκδοσης από το GHCR όταν δεν υπάρχει
   ήδη.
3. Εκκίνηση του container με το επώνυμο volume `adaptive-learner-data`
   προσαρτημένο στο `/app/data`, ώστε τα δεδομένα να επιβιώνουν από
   ενημερώσεις.
4. Αναμονή για τον έλεγχο υγείας του backend και μετά άνοιγμα του
   προεπιλεγμένου browser του χρήστη στη δημοσιευμένη θύρα.
5. Όταν ο χρήστης ζητήσει διακοπή, διακοπή του container.

Ο launcher ενσωματώνει την έκδοση-στόχο (literal `__version__` +
`_build_info.py` γραμμένο από το spec αρχείο κατά το build· πηγή
αλήθειας είναι το `backend/pyproject.toml`). Η μηχανή εκτελεί επίσης
έναν **έλεγχο ενημερώσεων στο παρασκήνιο** έναντι του GitHub Releases
API (ενεργοποιημένο μέσω `update_check_enabled` στο `launcher.json`):
ρωτά το `/repos/.../releases/latest` και ειδοποιεί τον χρήστη μόνο όταν
υπάρχει αυστηρά νεότερη έκδοση. Ο έλεγχος αποτυγχάνει σιωπηλά σε κάθε
σφάλμα (χωρίς δίκτυο, GitHub εκτός λειτουργίας, όριο ρυθμού, κακοσχηματισμένη
απάντηση), ώστε να μην μπλοκάρει ούτε να διακόπτει ποτέ τον launcher.

Το GitHub Actions χτίζει τρία binaries ανά release:

- `launcher-linux.yml` → `adaptive-learner-launcher` (Linux)
- `launcher-macos.yml` → `adaptive-learner-launcher` (macOS)
- `launcher-windows.yml` → `adaptive-learner-launcher.exe`

Ο launcher σκόπιμα δεν είναι το πρωταρχικό κανάλι διανομής
(αυτό είναι το Docker). Υπάρχει για χρήστες που θέλουν εμπειρία
"διπλό κλικ για εγκατάσταση" χωρίς να πληκτρολογούν εντολές compose.

Η πλήρης αλυσίδα διαμόρφωσης τριών επιπέδων (YAML έργου < επικάλυψη
χρήστη < μεταβλητές περιβάλλοντος) τεκμηριώνεται στο
`docs/configuration.md`.

## Αρχιτεκτονική CI/CD

Κάθε workflow τρέχει σε απομόνωση· χωρίς κοινή κατάσταση μεταξύ τους:

| Workflow | Ενεργοποίηση | Τι κάνει |
|---|---|---|
| `ci.yml` | push / PR στα `develop`, `main` | Τεστ + lint + tsc |
| `coverage.yml` | καθημερινό schedule, dispatch | Coverage HTML + xml (backend, frontend, ανά plugin) |
| `release-gate.yml` | push tag `v*.*.*`, dispatch | Έλεγχος απόκλισης pin έκδοσης |
| `deploy-gh-pages.yml` | push στο `main`, dispatch | Build + deploy GH Pages |
| `launcher-{linux,macos,windows}.yml` | push στο `main` (διαδρομές `launcher/**`), dispatch | Build του binary launcher + `.sha256` (artifact του workflow· ο release manager το επισυνάπτει χειροκίνητα στο release) |
| `dexie-smoke.yml` | καθημερινό schedule, `release/**`, dispatch (όχι σε PRs) | Πύλη smoke των routes σε λειτουργία Dexie |
