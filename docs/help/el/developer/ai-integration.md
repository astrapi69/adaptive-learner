# Ενσωμάτωση ΤΝ

Το Adaptive Learner εκτελεί κάθε συνομιλία μάθησης μέσω έως
**τριών** κλήσεων ΤΝ ανά γύρο - η streamed απάντηση, ο αξιολογητής
βήματος και (στο βήμα 7) ο αξιολογητής μετάβασης θέματος. Τέσσερις
πάροχοι έρχονται έτοιμοι (ένας, ο Perplexity, μόνο στο backend)· νέοι
πάροχοι συνδέονται μέσω της οικογένειας hooks `ai_complete*`.

## Ο hook ai_complete

```python
# backend/app/hookspecs.py
@hookspec(firstresult=True)
def ai_complete(
    messages: list[dict[str, Any]],
    model: str,
    api_key: str,
    max_tokens: int = 1024,
) -> str | None:
    """Επιστρέφει το κείμενο βοηθού, ή None αν αυτό το plugin δεν χειρίζεται το ``model``."""
```

Το `firstresult=True` σημαίνει ότι το pluggy σταματά στο πρώτο
μη-None επιστρεφόμενο. Κάθε plugin παρόχου ελέγχει το πρόθεμα
`model` και επιστρέφει το κείμενο αν κατέχει το μοντέλο:

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... κλήση Anthropic API, επιστροφή κειμένου ...
```

Παρέχονται τέσσερα plugins: `ai-anthropic` (claude-*), `ai-openai`
(gpt-*), `ai-gemini` (gemini-*) και `ai-perplexity` (sonar-*).
Το plugin Perplexity υπάρχει μόνο στο backend (δεν έχει client για
άμεσες κλήσεις από τον browser), οπότε εξυπηρετεί τη λειτουργία API
αλλά όχι το build σε λειτουργία Dexie.

## Ασύγχρονες + streaming παραλλαγές

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """Awaitable· ίδια μορφή με ai_complete. v1.5.0+."""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """Επιστρέφει async iterator τμημάτων κειμένου. v1.6.0+."""
```

Το `ai_complete_async` χρησιμοποιείται από το session route στο
όριο κύκλου βήμα 6→7, ώστε η αξιολόγηση βήματος και η μετάβαση
θέματος να εκτελεστούν ταυτόχρονα μέσω `asyncio.gather`
(`async_evaluation: true` στο `session.yaml`).

Το `ai_complete_stream` τροφοδοτεί το streaming SSE endpoint
`POST /api/plugins/session/{id}/message/stream` που εκπέμπει
γεγονότα `start` / `chunk` / `done`.

## Λογική επιλογής παρόχου (v1.20.0)

Η `_resolve_active_key()` του session route καλεί
`services/settings.resolve_api_key(db, user_id, provider)`
που διατρέχει την τριεπίπεδη αλυσίδα:

1. Μεταβλητή περιβάλλοντος `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY`.
2. `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key` στο
   `~/.config/adaptive_learner/secrets.yaml`.
3. Fernet-αποκρυπτογραφημένο `UserSettings.api_key_<provider>`.
4. `None` - η κλήση εμφανίζει `ai_error` στο UI.

Η `resolve_default_model(db, user_id, provider)` διατρέχει την
ίδια αλυσίδα για την παράκαμψη μοντέλου (env > yaml > παράκαμψη UI >
`DEFAULT_MODELS[provider]`).

Στη συνέχεια εκτελείται το `ai_complete*` με τις επιλυμένες τιμές.
Το plugin του αντίστοιχου παρόχου επιστρέφει το κείμενο· τα υπόλοιπα
επιστρέφουν None (firstresult σταματά στο πρώτο αποτέλεσμα).

## Αρχιτεκτονική διπλής προτροπής (v0.5.0) + auto-loop (v1.4.0)

Κάθε `POST /api/plugins/session/{id}/message` για ρόλο `user`
κάνει έως τρεις κλήσεις ΤΝ:

1. **Απάντηση μάθησης** - streamed μέσω `ai_complete_stream`.
   Η system prompt συντίθεται από `build_prompt(project, profile,
   method, cycle_step, lang)` από τον πίνακα 42 κελιών, και
   προσαρτάται μια ρητή οδηγία «απάντησε στη γλώσσα του μαθητή»
   (`build_language_directive(lang)`, #827 - δες παρακάτω).
   `max_tokens=1024`. Το SSE εκπέμπει γεγονότα `start` / `chunk` /
   `done`.
2. **Αξιολογητής βήματος** - ξεχωριστή system prompt
   (`EVALUATION_SYSTEM_PROMPT`) που ζητά από την ΤΝ να διαβάσει
   την ανταλλαγή και να εκπέμψει ετυμηγορία JSON
   (`advance`, `confidence`, `reason`, `suggested_step`).
   `max_tokens=256`. Η ετυμηγορία καθορίζει την προώθηση
   `cycle_step` (με πύλη `confidence ≥ 0.7`).
3. **Μετάβαση θέματος** - μόνο στο βήμα 7. Μια τρίτη κλήση ΤΝ
   κρίνει αν το θέμα ενσωματώθηκε και αν να ξεκινήσει νέος κύκλος
   σε νέο υποθέμα. Όριο `max_cycles=5` ανά συνεδρία.

Αν ο αξιολογητής επιστρέψει μη-αναλύσιμο JSON, ενεργοποιείται η
ντετερμινιστική εναλλακτική +1 (περιορισμένη στο 7) και καταγράφεται
`fallback_used=True`.

Το όριο κύκλου (βήμα 6 → 7) εκτελεί αξιολόγηση βήματος +
μετάβαση θέματος ταυτόχρονα μέσω `asyncio.gather` (εξοικονομεί
~T₂ καθυστέρησης). Επιστρέφεται στο μπλοκ `timings` της απάντησης
μηνύματος (`learning_ms`, `evaluation_ms`, `topic_transition_ms`,
`total_ms`, `parallel_saved_ms`).

## Ο πίνακας προτροπών 42 κελιών

Το `plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`
περιέχει ένα `dict[method, dict[step, dict[lang, str]]]` - έξι
μέθοδοι, επτά βήματα, δύο γλώσσες, 84 κελιά. Κάθε κελί είναι
1-2 προτάσεις που ορίζουν τον ρόλο της ΤΝ + το task του βήματος.
Ένα μπλοκ πλαισίου ("Learning project: 'X' | Goal: 'Y'. Profile
hint: …") προσαρτάται κατά τη σύνθεση.

Για τη λειτουργία Dexie, οι προτροπές εξάγονται αυτούσιες στο
`frontend/src/data/session-prompts.json` και φορτώνονται από
`frontend/src/storage/ai/prompts.ts`. Ίδιο κείμενο, ίδια μορφή
μπλοκ πλαισίου - δεν είναι δυνατή απόκλιση.

## Οδηγία γλώσσας εξόδου (#827)

Ο πίνακας 42 κελιών είναι γραμμένος μόνο σε δύο γλώσσες (de / en),
οπότε ένας μαθητής με μια από τις άλλες γλώσσες διεπαφής θα λάμβανε
αγγλική προτροπή και θα έπαιρνε αγγλική απάντηση. Για να διορθωθεί
αυτό, στη συντεθειμένη system prompt προσαρτάται μια ρητή εντολή
«απάντησε στη γλώσσα του μαθητή». Ονομάζει τη γλώσσα του μαθητή
(αγγλικό όνομα + ενδώνυμο), ώστε η ΤΝ να απαντά σε αυτήν ανεξάρτητα από
τη γλώσσα στην οποία είναι γραμμένη η ίδια η προτροπή, και καλύπτει και
τις **11** γλώσσες διεπαφής.

Το backend τη φτιάχνει στο
`plugins/adaptive-learner-plugin-session/.../prompts.py`
(`LANGUAGE_NAMES` + `build_language_directive(lang)`)· η θύρα Dexie είναι
ίδια byte προς byte στο
`frontend/src/storage/ai/prompts.ts`
(`buildLanguageDirective(lang)`), οπότε οι δύο λειτουργίες δεν
αποκλίνουν ποτέ.

## Προσθήκη νέου παρόχου

1. Δημιούργησε `plugins/adaptive-learner-plugin-ai-newprovider/`. <!-- doc-ref-exempt: the directory the reader creates -->
2. Υλοποίησε τον hookimpl `ai_complete`: ελέγξε το πρόθεμα
   μοντέλου, κάλεσε το HTTP API του παρόχου, επέστρεψε το κείμενο.
3. Πρόσθεσε τον πάροχο με ένα φθηνό προεπιλεγμένο μοντέλο στο
   `DEFAULT_MODELS` στο `backend/app/services/ai_caller.py`· είναι ο
   μόνος πίνακας (τον διαβάζουν το plugin συνεδρίας, οι εισαγωγές και
   ο έλεγχος μαθημάτων, και ένα τεστ απορρίπτει δεύτερο αντίγραφο).
4. Πρόσθεσε το όνομα παρόχου στο enum `AIProvider` στο
   `app/schemas/__init__.py`.
5. Πρόσθεσέ το στο `AI_PROVIDERS` στο
   `frontend/src/lib/constants.ts`.
6. Για ισοτιμία Dexie-mode: πρόσθεσε client στο
   `frontend/src/storage/ai/ai-providers.ts` και δρομολόγησε σε αυτό
   από το `aiComplete()`.

Κάθε plugin παρόχου τεστάρει τον hookimpl + κλήση παρόχου σε
απομόνωση - δες `plugins/adaptive-learner-plugin-ai-anthropic/tests/`
για πρότυπο (η HTTP κλήση παρόχου γίνεται mock).

## Άμεσες κλήσεις από browser (λειτουργία Dexie)

Στη λειτουργία Dexie η κλήση ΤΝ δεν περνά από το σύστημα plugin.
Το `storage/ai/ai-providers.ts` κάνει απευθείας το HTTP request.
Το Anthropic απαιτεί την επικεφαλίδα
`anthropic-dangerous-direct-browser-access: true` για να ξεπεραστεί
το CORS preflight· OpenAI και Gemini δέχονται άμεσες κλήσεις
από browser.

Η λογική διπλής προτροπής είναι ίδια και στις δύο λειτουργίες -
το `storage/ai/session-flow.ts` καλεί `aiComplete()` δύο φορές και
αναλύει το JSON του αξιολογητή με τον ίδιο τρόπο που το κάνει
το backend. Κάθε λειτουργία ΤΝ με άμεσες κλήσεις από τον browser
βρίσκεται στο `frontend/src/lib/ai/` (οι καθαρές μηχανές) και στο
`frontend/src/storage/ai/` (οι clients των παρόχων), οπότε η ανάπτυξη
στο GitHub Pages εκτελεί ολόκληρη την επιφάνεια ΤΝ χωρίς backend.

## Κατώφλι εμπιστοσύνης

Το `step_evaluation.confidence_threshold` (προεπιλογή 0.7)
του `backend/config/plugins/session.yaml` καθορίζει αν μια πραγματική (μη
εναλλακτική) ετυμηγορία αξιολογητή μετακινεί πραγματικά το
cycle_step. Ορίσου υψηλότερα για πιο συντηρητική συμπεριφορά,
χαμηλότερα για πιο επιθετική. Οι ετυμηγορίες εναλλακτικής
(αποτυχίες ανάλυσης) εφαρμόζουν πάντα την προώθηση +1.

Η θύρα Dexie αντικατοπτρίζει αυτό με σταθερό 0.7 στο
`storage/ai/session-flow.ts`· το `session-flow.test.ts` διαβάζει την
τιμή από το `session.yaml` και αποτυγχάνει όταν οι δύο αποκλίνουν.
Ρύθμιση στο UI σκόπιμα δεν υπάρχει: τα κλειδιά είναι `# INTERNAL` και
αλλάζουν μόνο στο YAML (#3436).

## Pipeline δημιουργίας ασκήσεων με ΤΝ (EXP-036 / AIX-01..06)

Για ένα μάθημα που έχει μόνο θεωρία, η ΤΝ μπορεί να γράψει ασκήσεις. Το
pipeline είναι `generate -> quality-gate -> balance -> feedback`, όλο
μέσα στο `frontend/src/lib/ai/`. Οι μηχανές έχουν ποιότητα βιβλιοθήκης
(χωρίς imports από την κατάσταση της εφαρμογής) και παίρνουν ένα SEAM
παρόχου, ώστε οι διαδρομές Dexie (άμεσα από τον browser) και API να
περνούν η καθεμία τη δική της συνάρτηση completion:

1. **Δημιουργία (AIX-01)** - το
   `exercise-generation-prompt.ts` φτιάχνει την προτροπή από τα βήματα
   θεωρίας του μαθήματος· το `generate-exercises.ts` καλεί την ΤΝ και το
   `exercise-generation-parser.ts` αναλύει αμυντικά την απάντηση σε
   δομικά έγκυρες κάρτες (ανέχεται έξοδο μέσα σε fences και εισαγωγικό
   κείμενο).
2. **Πύλη ποιότητας (AIX-03)** - το
   `exercise-quality-gate.ts` είναι ένα ντετερμινιστικό φίλτρο (χωρίς
   ΤΝ): απορρίπτει διπλότυπα, απαντήσεις ενός χαρακτήρα, έναν
   παραπλανητή ίδιο με τη σωστή απάντηση, μια κάρτα αντιστοίχισης με
   λιγότερα από τρία ζεύγη κ.λπ., και σημειώνει τα ήπια προβλήματα ως
   προειδοποιήσεις.
3. **Ισορροπία (AIX-04)** - το
   `exercise-distribution.ts` αναδιατάσσει (ποτέ δεν διαγράφει) τις
   κάρτες, ώστε κανένας τύπος άσκησης να μην υπερισχύει στην αρχή και ο
   ίδιος τύπος να μην επαναλαμβάνεται τρεις φορές στη σειρά όσο υπάρχει
   διαθέσιμος άλλος τύπος. Η `distributionGaps()` αναφέρει τους τύπους
   που λείπουν, ώστε μια προτροπή αναδημιουργίας να μπορεί να τους
   αναφέρει.
4. **Αναδημιουργία με σχόλια (AIX-05)** - τα σχόλια του χρήστη
   ενσωματώνονται ξανά στην προτροπή για ένα ακόμη πέρασμα.

Ένα **κουμπί «δημιουργία ασκήσεων»** εμφανίζεται στα μαθήματα που έχουν
μόνο θεωρία (AIX-02), και η **μαζική δημιουργία (AIX-06)** εκτελεί το
pipeline μάθημα προς μάθημα, σειριακά, για κάθε μάθημα μόνο με θεωρία
ενός συνόλου (`generate-exercises-for-set.ts` + `set-batch-deps.ts`):
σειριακά για λόγους ορίου tokens και ρυθμού κλήσεων, με αναφορά προόδου,
παράλειψη ενός μαθήματος που αποτυγχάνει και σεβασμό σε ένα
`AbortSignal` (τα μαθήματα που δημιουργήθηκαν ήδη διατηρούνται).

## Έλεγχος περιεχομένου με ΤΝ (EXP-033)

Έλεγχοι ποιότητας με ΤΝ σε ολόκληρο το σύνολο για περιεχόμενο που
γράφτηκε από συγγραφείς. Ο χρήστης επιλέγει πάροχο + μοντέλο και εκτελεί
μια αναφορά **«Έλεγχος με ΤΝ»**:

- Το `content-validator.ts` φτιάχνει μια προτροπή **σε παρτίδες**
  (`VALIDATION_BATCH_SIZE` κάρτες ανά κλήση) και αναλύει την απάντηση
  JSON· το `validation-runner.ts` ενορχηστρώνει τις παρτίδες και
  συγκεντρώνει τα αποτελέσματα ανά κάρτα πίσω από το ίδιο seam παρόχου.
  Προστασίες κόστους περιορίζουν τις κάρτες ανά εκτέλεση και το σημείο
  κλήσης επιβάλλει όριο ρυθμού.
- Η αναφορά αποθηκεύεται προσωρινά στο IndexedDB και εξάγεται σε
  Markdown (`validation-markdown.ts`), με μια γραμμή προέλευσης
  "Checked with: <provider> <model>" (`validation-provenance.ts`).
- Ένα **hash περιεχομένου + υπογραφή** (`content-hash.ts`,
  `validation-signature.ts`) στηρίζει ένα **σήμα "AI-Checked"**, ώστε
  ένα σύνολο του οποίου το περιεχόμενο άλλαξε μετά τον έλεγχο να μην
  εμφανίζεται πλέον ως ελεγμένο.

## Επισκόπηση διαμορφωμένων παρόχων + δοκιμή ανά πάροχο (#810)

Η καρτέλα ΤΝ των Ρυθμίσεων δείχνει έναν `ConfiguredProvidersTable` - μία
γραμμή ανά πάροχο με το μοντέλο του, μια **καλυμμένη προεπισκόπηση
κλειδιού** (οι πρώτοι 4 + αποσιωπητικά + οι τελευταίοι 4 χαρακτήρες μέσω
`lib/providers/maskSecret.ts`), το radio του ενεργού παρόχου και ένα
**κουμπί Δοκιμή ανά πάροχο**. Η δοκιμή καλεί το endpoint **λίστας
μοντέλων** του παρόχου (OpenAI `/v1/models`, Gemini `/v1beta/models`,
Anthropic `/v1/models`), **όχι** μια κλήση παραγωγής, οπότε μια επιτυχής
δοκιμή δεν κοστίζει τίποτα (#800).

Η καλυμμένη προεπισκόπηση έρχεται με το payload των ρυθμίσεων
(`key_preview_<provider>`): υπολογίζεται στον διακομιστή στη λειτουργία
API και στον client στη λειτουργία Dexie, οπότε η επισκόπηση λειτουργεί
και στις δύο λειτουργίες.

Η επιλογή μοντέλου ομαδοποιεί τη ζωντανή λίστα μοντέλων σε
**Προτεινόμενα** + **Όλα τα μοντέλα**
(`lib/ai/model-recommendations.ts`): μια μικρή στατική λίστα
προτεινόμενων ΟΙΚΟΓΕΝΕΙΩΝ μοντέλων (αντιστοίχιση ως προθέματα id,
κερδίζει η παραλλαγή με τη νεότερη ημερομηνία) φέρνει στην κορυφή τα ίδια
2-3 καλά μοντέλα για κάθε πάροχο. Η ζωντανή λίστα ανακαλύπτεται μέσω του
ίδιου endpoint λίστας μοντέλων (`storage/ai/model-discovery.ts` στη
λειτουργία Dexie· `backend/app/services/model_discovery.py` στη
λειτουργία API), με cache στο sessionStorage ανά καρτέλα.

## Πύλη λειτουργιών (ενεργή / απενεργοποιημένη / κρυφή)

Οι λειτουργίες ΤΝ περνούν από ένα κεντρικό μητρώο
(`frontend/src/features/featureConfig.ts`) και το hook
`useFeatureAvailable` (`features/useFeatureAvailable.ts`), που
επιλύεται από ένα memoised πλαίσιο `{mode, hasAiKey}`. Κάθε λειτουργία
που στηρίζεται σε ΤΝ (έναρξη/συνέχιση συνεδρίας, ανάλυση συνομιλιών,
εξαγωγή Anki, ερωτήσεις/οδηγός NotebookLM, δημιουργία μαθημάτων με ΤΝ,
προφορά) βρίσκεται στο `NEEDS_AI_KEY`: εμφανίζεται ως **ενεργή** με ένα
χρησιμοποιήσιμο κλειδί, **απενεργοποιημένη** (αιτία `api_key_required`)
χωρίς αυτό, και ποτέ σιωπηλά **κρυφή** - σύμφωνα με την πολιτική
κατάστασης λειτουργιών «ορατή αλλά απενεργοποιημένη» (#335).

## Άλλες επιφάνειες ΤΝ (σύνοψη μόνο ανάγνωσης)

Πολλές μη-συνεδριακές λειτουργίες χρησιμοποιούν τα ίδια plugin
παρόχων μέσω `ai_complete*`:

- **Αναλυτής συνομιλιών** (Phase 12 / v0.9.0+) -
  Το `frontend/src/chat_import/analysis.ts` χωρίζει σε τμήματα τις
  εισαγόμενες αντιγραφές στα 16K χαρακτήρες με επικάλυψη 2 μηνυμάτων,
  εκτελεί `ai_complete` ανά τμήμα, συγχωνεύει αποτελέσματα. Εξάγει
  θέμα / αδυναμίες / error_patterns / recommended_method /
  vocabulary (από v1.20.0). Ανεκτικός αναλυτής JSON χειρίζεται
  ακατάλληλη συμπεριφορά Haiku-class (φραγμένη έξοδος, εισαγωγικό
  πεζόλογο).
- **Εξαγωγή Anki** (Phase 30 / v1.17.0) - Το `plugins/.../
  anki/card_extraction.py` εξάγει υποψήφιες κάρτες flash από
  συνεδρία ή συνομιλία· η διαδρομή λεξιλογίου εκτελείται
  client-side χωρίς ΤΝ όταν υπάρχει `analysis_result.vocabulary`.
- **Ερωτήσεις μελέτης NotebookLM + οδηγός** (Phase 32 /
  v1.19.0) - `plugins/.../notebooklm/question_generator.py`
  + `study_guide.py`· ανεκτικός αναλυτής JSON· οι ερωτήσεις που
  επεξεργάστηκε ο χρήστης παραλείπουν αναδημιουργία.
- **Κριτής προφοράς** (Phase 31 / v1.18.0) -
  Το `plugins/.../pronunciation.py` παράγει στοχευμένες φράσεις
  + κρίνει ομοιότητα ηχογράφησης μαθητή (επιλεξιμότητα καθορίζεται
  από την ταξινομία θεμάτων Languages).
