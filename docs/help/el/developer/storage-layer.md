# Επίπεδο αποθήκευσης

Το επίπεδο αποθήκευσης (`frontend/src/storage/`) δίνει στο
frontend δύο εναλλάξιμα backends πίσω από ένα ενιαίο συμβόλαιο.
Το συμβόλαιο βρίσκεται στο
`frontend/src/storage/types/core/service.ts`· η λίστα namespaces εκεί
είναι η αναφορά.

## Διάταξη φακέλων

Το `storage/` έχει στη ρίζα του τις δύο υλοποιήσεις του
`IStorageService` και το factory, ενώ η μεταφερμένη λογική είναι
ομαδοποιημένη σε δέκα υποφακέλους ανά αρμοδιότητα:

- Ρίζα: `api-storage.ts` (ApiStorage), `dexie-storage.ts`
  (DexieStorage), `index.ts` (το factory `getStorage()`).
- Υποφάκελοι: `ai/`, `anki/`, `backup/`, `content/`, `dexie/`,
  `gamification/`, `lessons/`, `services/`, `sync/`, `types/`
  (και το ίδιο το `types/` χωρίζεται σε `content/`, `core/`,
  `integrations/`, `learning/`).

## IStorageService

Το `frontend/src/storage/types/core/service.ts` ορίζει τη διεπαφή που κάθε
υλοποίηση αποθήκευσης ικανοποιεί. Αντικατοπτρίζει τα namespaces
`api.*` από το `api/client.ts` 1:1:

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Core
  i18n: II18nNamespace;
  users: IUsersNamespace;
  projects: IProjectsNamespace;
  settings: ISettingsNamespace;   // get/set including key_source_*
  assessment: IAssessmentNamespace;
  session: ISessionNamespace;     // includes streamMessage()
  tracking: ITrackingNamespace;
  tools: IToolsNamespace;
  curricula: ICurriculaNamespace;
  topics: ITopicsNamespace;
  lessons: ILessonsNamespace;
  plugins: IPluginsNamespace;
  imports: IImportsNamespace;
  system: ISystemNamespace;
  // Backup + export
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taxonomy
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Gamification + exports
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // Content + learning
  contentLoader: IContentLoaderNamespace;
  lessonProgress: ILessonProgressNamespace;
  elementErrors: IElementErrorsNamespace;
  pluginSettings: IPluginSettingsNamespace;
  learningRepo: ILearningRepoNamespace;
  missions: IMissionsNamespace;
  github: IGitHubNamespace;
  reset(confirmation: string): Promise<{ reset: true; tables_cleared: number }>;
}
```

Κάθε σελίδα καταναλώνει `IStorageService` μέσω του factory
`getStorage()`. Οι σελίδες δεν εισάγουν ποτέ απευθείας το
`api/client.ts` ή τη βάση δεδομένων Dexie.

## ApiStorage

Το `storage/api-storage.ts` είναι λεπτό pass-through στο `api.*`.
Κάθε μέθοδος αναθέτει 1:1.

## DexieStorage

Το `storage/dexie-storage.ts` αποθηκεύει τα πάντα στο IndexedDB
μέσω Dexie 4. Το σχήμα στο `storage/dexie/db.ts`
αντικατοπτρίζει τα μοντέλα SQLAlchemy και προσθέτει stores που
υπάρχουν μόνο στο πρόγραμμα περιήγησης· ποιο store αντιστοιχεί σε
ποιον πίνακα, ανά περιοχή, το δείχνει η σελίδα
[Μοντέλο δεδομένων](data-model.md).

Το `DexieStorage` ΔΕΝ είναι ένα τεράστιο αρχείο. Χωρίζεται σε modules
namespace ανά τομέα, ομαδοποιημένα ανά αρμοδιότητα. Η μηχανή Dexie, τα
γενικά namespaces CRUD και οι μεταναστεύσεις σχήματος βρίσκονται στο
`storage/dexie/`:

| Module | Αρμοδιότητα |
|---|---|
| `dexie/db.ts` | Μηχανή βάσης δεδομένων Dexie + εκδόσεις σχήματος |
| `dexie/db-migrations.ts` | προσθετικές μεταναστεύσεις προς τα εμπρός |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | μορφές γραμμών + γενικό CRUD |
| `dexie/dexie-users.ts` | namespaces users + projects |
| `dexie/dexie-settings.ts` | namespace settings |
| `dexie/dexie-session.ts` | ενορχήστρωση συνεδρίας |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | namespace imports |
| `dexie/dexie-user-data.ts` | συνεισφορές, δικές σου διαδρομές μάθησης, κατάσταση πλεονασμού γλωσσών |
| `dexie/badges-data.ts` | ενσωματωμένος κατάλογος αρχικών σημάτων |

Τα namespaces Dexie που αφορούν έναν τομέα βρίσκονται μαζί με τη λογική
του τομέα τους αντί στο `dexie/`:

| Module | Αρμοδιότητα |
|---|---|
| `gamification/dexie-gamification.ts` | XP / σήματα / σερί |
| `gamification/lesson-xp-dexie.ts` | κανόνας XP μαθημάτων |
| `gamification/missions-dexie.ts` | ημερήσιες αποστολές |
| `lessons/lesson-progress-dexie.ts` | πρόοδος μαθημάτων |
| `lessons/element-errors-dexie.ts` | παρακολούθηση λαθών ανά στοιχείο (SRS) |
| `content/content-loader-dexie.ts` | σύνολα περιεχομένου |

Η μεταφερμένη λογική ΤΝ + συνεδρίας βρίσκεται στο `storage/ai/`:

| Module | Αρμοδιότητα |
|---|---|
| `ai/prompts.ts` | Πίνακας system-prompt 42 κελιών |
| `ai/step-evaluator.ts` | Θύρα αξιολόγησης βήματος διπλής προτροπής |
| `ai/session-flow.ts` | Ενορχήστρωση έναρξης + μηνύματος |
| `ai/ai-providers.ts` | HTTP clients Anthropic/OpenAI/Gemini |

Η λογική assessment / tracking / tools βρίσκεται στο
`storage/services/`:

| Module | Αρμοδιότητα |
|---|---|
| `services/assessment.ts` | Πακέτο 12 ερωτήσεων + υπολογιστής προφίλ |
| `services/tracking.ts` | Αθροιστής + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

Δεδομένα bundle βρίσκονται στο `frontend/src/data/`:

- `assessment-questions.json` - εξαγόμενο αυτούσιο από τη λίστα
  `QUESTIONS` του backend (12 ερωτήσεις, πολύγλωσσες).
- `session-prompts.json` - εξαγόμενο αυτούσιο από το dict `_PROMPTS`
  του backend (6 μέθοδοι × 7 βήματα).

## Ακεραιότητα δεδομένων στο Dexie

Το IndexedDB είναι ασύγχρονο και μοιράζεται σε πολλές καρτέλες, οπότε
ένα απλοϊκό get-spread-put χάνει ταυτόχρονες ενημερώσεις. Το DexieStorage
χρησιμοποιεί:

- **Ατομική μεταβολή, ποτέ αφύλακτο read-modify-write.**
  `table.modify(...)` για επιτόπου ενημερώσεις πεδίων και
  `db.transaction("rw", ...)` γύρω από ένα `update` πλήρους
  αντικατάστασης.
- **Μοναδικά ευρετήρια ως δίχτυ ασφαλείας στο επίπεδο της βάσης** (π.χ.
  `&user_id` στα singletons, `&key` στα σήματα, το σύνθετο
  `&[user_id+badge_id]` στο `userBadges`).
- **Προσθετικές μεταναστεύσεις προς τα εμπρός.** Ένα νέο ευρετήριο ή
  ένας νέος πίνακας ανεβάζει την έκδοση σχήματος του Dexie· η αναβάθμιση
  συμπληρώνει τις υπάρχουσες γραμμές / αφαιρεί τα διπλότυπα. Τα stores
  μιας υπάρχουσας έκδοσης δεν αλλάζουν ποτέ επιτόπου - προστίθεται μια
  νέα `version(n)`.

## Μορφή αντιγράφου ασφαλείας

Το αντίγραφο ασφαλείας είναι ένα αρχείο `.alb` - ένα ZIP, όχι ένα
μοναδικό dump JSON. Δίπλα στα δεδομένα των πινάκων φέρει μπλοκ που το
frontend συλλέγει και εφαρμόζει το ίδιο και στις δύο λειτουργίες
αποθήκευσης (η λίστα είναι στο
`frontend/src/lib/backup/portableBackup.ts`), για παράδειγμα το
στιγμιότυπο του localStorage, το `plugin_settings` (όπως συνδεδεμένα
αποθετήρια περιεχομένου, εξαργυρωμένες προσκλήσεις, ο διακόπτης του
Αποθετηρίου μάθησης· το token ενός αποθετηρίου και ο φάκελος
αποθετηρίου δεν ταξιδεύουν) και το `ai_validation_results`
(αποθηκευμένες αναφορές ελέγχου περιεχομένου με ΤΝ, κενό στη λειτουργία
API). Κάθε διαδρομή πλήρους αντιγράφου περνά από το
`exportPortableBackup` / `restoreClientSnapshots`· η λογική των πινάκων
βρίσκεται στο `storage/backup/`. Ένα κατεβασμένο σύνολο που η πηγή του
το προσφέρει ακόμη ταξιδεύει στο `content_set_refs` (πηγή, id συνόλου,
έκδοση) αντί στο `content_sets`, και η επαναφορά το κατεβάζει ξανά· τα
δικά σου σύνολα και τα σύνολα που τίποτα άλλο δεν θα μπορούσε να φέρει
πίσω μένουν στο `content_sets`
(`frontend/src/lib/backup/references/contentReferences.ts`).

## Προσθήκη τρίτου storage backend

Υλοποίησε `IStorageService` με όποιο επίπεδο επιμονής θέλεις
(Supabase, Firestore, custom REST API). Καταχώρισέ το στο factory
του `storage/index.ts`:

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

Πρόσθεσε τη λειτουργία στον τύπο `StorageMode` στο
`storage/types/core/service.ts`:

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Σύνδεσέ το στο τμήμα storage-mode του UI Ρυθμίσεων. Χωρίς άλλες
αλλαγές αρχείων - οι σελίδες εξακολουθούν να χρησιμοποιούν το
`getStorage()`.

## Άμεσες κλήσεις ΤΝ από browser

Το `storage/ai/ai-providers.ts` υλοποιεί τρεις clients παρόχων:

- **Anthropic** - POST στο `https://api.anthropic.com/v1/messages`
  με την επικεφαλίδα `anthropic-dangerous-direct-browser-access: true`.
  Αυτή είναι η ρητή δυνατότητα opt-in του Anthropic για κλήσεις
  από browser· χωρίς αυτή το CORS απορρίπτει.
- **OpenAI** - POST στο `https://api.openai.com/v1/chat/completions`
  με `Authorization: Bearer ${apiKey}`. Το CORS είναι ανοιχτό
  από προεπιλογή.
- **Gemini** - POST στο
  `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`.
  Πιστοποίηση με query-param· χωρίς πεδίο system· τα system messages
  ενσωματώνονται στην πρώτη σειρά χρήστη.

Και οι τρεις κανονικοποιούν τα σφάλματα σε `ApiError(status, "Provider: detail")`
ώστε το υπάρχον frontend toast / GitHub-Issue UX να τα αποδίδει
χωρίς διακλαδώσεις.

## Γιατί cleartext API keys στη λειτουργία Dexie;

Στη λειτουργία Dexie το API key του χρήστη βρίσκεται στο IndexedDB
σε cleartext (`UserSettings.api_key_{provider}`). Αποδεκτό μοντέλο
απειλής:

- Τα δεδομένα δεν εγκαταλείπουν ποτέ τη συσκευή του χρήστη.
- Ο πάροχος ΤΝ ΕΙΝΑΙ το μόνο endpoint δικτύου που βλέπει ποτέ
  το κλειδί.
- Η κρυπτογράφηση στο IndexedDB θα απαιτούσε είτε προτροπή
  κωδικού ανά συνεδρία (εχθρικό UX) είτε σταθερό κλειδί
  ενσωματωμένο στην εφαρμογή (θέατρο ασφαλείας - ο εισβολέας
  έχει το bundle).

Η συμπεριφορά Server-mode είναι διαφορετική: τα API keys περνούν
από κρυπτογράφηση Fernet σε ηρεμία (`ADAPTIVE_LEARNER_SECRET_KEY`).
Το ApiStorage δεν βλέπει ποτέ το cleartext.

Και οι δύο λειτουργίες εκθέτουν επίσης
μια απόδοση πηγής ανά πάροχο
(`UserSettings.key_source_anthropic | openai | gemini`) ώστε το UI
να αποδίδει "Key from: secrets.yaml" / "environment" / "Settings".
Στη λειτουργία Dexie η πηγή καταρρέει σε `settings` ή `none`
επειδή το sandbox browser δεν έχει πρόσβαση στο filesystem -
το `secrets.yaml` είναι έννοια desktop / server-mode.

## Επίλυση λειτουργίας

Το `storage/index.ts` επιλύει τη λειτουργία με αυτή τη σειρά:

1. `VITE_STORAGE_MODE === "dexie"` κατά το build - μια ανάπτυξη μόνο με
   Dexie (GH Pages / εγκατεστημένη PWA) δεν έχει backend, οπότε αυτό
   είναι δεσμευτικό και υπερισχύει κάθε αποθηκευμένης προτίμησης. Μια
   παλιά αποθηκευμένη επιλογή `"api"` δεν θα μπορούσε ποτέ να
   ικανοποιηθεί εκεί και θα έδινε 404 σε κάθε αίτημα.
2. `localStorage["adaptive-learner.storage_mode"]` - η επιλογή του
   χρήστη από τις Ρυθμίσεις, που εξετάζεται μόνο όταν το build ΔΕΝ είναι
   build μόνο με Dexie.
3. `VITE_STORAGE_MODE` (οποιαδήποτε άλλη τιμή) - προεπιλογή χρόνου build.
4. Εναλλακτική: `"api"` (προεπιλογή τοπικής ανάπτυξης).

Το αποτέλεσμα αποθηκεύεται για τη διάρκεια ζωής της σελίδας.
Ο κώδικας τεστ μπορεί να επαναφέρει μέσω `_resetStorageCacheForTests()`.
