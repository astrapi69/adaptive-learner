<!-- Translation: AI-generated, pending native review -->

# Depolama katmanı

Depolama katmanı (`frontend/src/storage/`), frontend'e
tek bir sözleşmenin arkasında iki değiştirilebilir arka uç sağlar.
Sözleşme `frontend/src/storage/types/core/service.ts`
içindedir; oradaki ad alanı listesi esas alınır.

## Dizin düzeni

`storage/`, kökünde iki `IStorageService` uygulamasını ve fabrikayı
tutar; taşınan mantık on konu alt dizininde gruplanmıştır:

- Kök: `api-storage.ts` (ApiStorage), `dexie-storage.ts`
  (DexieStorage), `index.ts` (`getStorage()` fabrikası).
- Alt dizinler: `ai/`, `anki/`, `backup/`, `content/`, `dexie/`,
  `gamification/`, `lessons/`, `services/`, `sync/`, `types/`
  (`types/` da `content/`, `core/`, `integrations/`, `learning/`
  olarak bölünür).

## IStorageService

`frontend/src/storage/types/core/service.ts`, her depolama uygulamasının
karşıladığı arayüzü tanımlar. Bu, `api/client.ts` içindeki
`api.*` ad alanlarını birebir yansıtır:

```typescript
export interface IStorageService {
  readonly mode: StorageMode;
  health(): Promise<{ status: string; version: string; debug: boolean }>;
  // Çekirdek
  i18n: II18nNamespace;
  users: IUsersNamespace;
  projects: IProjectsNamespace;
  settings: ISettingsNamespace;   // key_source_* dahil get/set
  assessment: IAssessmentNamespace;
  session: ISessionNamespace;     // streamMessage() dahil
  tracking: ITrackingNamespace;
  tools: IToolsNamespace;
  curricula: ICurriculaNamespace;
  topics: ITopicsNamespace;
  lessons: ILessonsNamespace;
  plugins: IPluginsNamespace;
  imports: IImportsNamespace;
  system: ISystemNamespace;
  // Yedekleme + dışa aktarma
  backup: IBackupNamespace;
  export: IExportNamespace;
  // Taksonomi
  subjects: ISubjectsNamespace;
  tags: ITagsNamespace;
  projectTaxonomy: IProjectTaxonomyNamespace;
  // Oyunlaştırma + dışa aktarmalar
  gamification: IGamificationNamespace;
  anki: IAnkiNamespace;
  pronunciation: IPronunciationNamespace;
  notebooklm: INotebookLmNamespace;
  // İçerik + öğrenme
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

Her sayfa, `IStorageService`'i `getStorage()` fabrikası aracılığıyla
kullanır. Sayfalar hiçbir zaman doğrudan `api/client.ts`'i veya
Dexie veritabanını içe aktarmaz.

## ApiStorage

`storage/api-storage.ts`, `api.*`'a ince bir geçiş katmanıdır.
Her yöntem birebir devredilir.

## DexieStorage

`storage/dexie-storage.ts`, Dexie 4 aracılığıyla her şeyi
IndexedDB'ye kaydeder. `storage/dexie/db.ts` içindeki şema
SQLAlchemy modellerini yansıtır ve yalnızca tarayıcıda bulunan
store'lar ekler; hangi store'un hangi tabloya karşılık geldiğini
bölümlere göre [Veri modeli](data-model.md) sayfası gösterir.

`DexieStorage` tek bir dev dosya DEĞİLDİR. Konuya göre gruplanmış, alan
başına ad alanı modüllerine bölünmüştür. Dexie motoru, genel CRUD ad
alanları ve şema geçişleri `storage/dexie/` altındadır:

| Modül | Sorumluluk |
|---|---|
| `dexie/db.ts` | Dexie veritabanı motoru + şema sürümleri |
| `dexie/db-migrations.ts` | yalnızca ekleyen ileri geçişler |
| `dexie/db-rows.ts` / `dexie/dexie-rows.ts` | satır biçimleri + genel CRUD |
| `dexie/dexie-users.ts` | users + projects ad alanları |
| `dexie/dexie-settings.ts` | settings ad alanı |
| `dexie/dexie-session.ts` | oturum orkestrasyonu |
| `dexie/dexie-curricula.ts` | curricula + topics |
| `dexie/dexie-taxonomy.ts` | subjects + tags + projectTaxonomy |
| `dexie/dexie-imports.ts` | imports ad alanı |
| `dexie/dexie-user-data.ts` | katkılar, özel öğrenme yolları, dil yinelenmesi durumu |
| `dexie/badges-data.ts` | pakete dahil rozet tohum kataloğu |

Alana özgü Dexie ad alanları `dexie/` içinde değil, kendi alan
mantıklarının yanında yaşar:

| Modül | Sorumluluk |
|---|---|
| `gamification/dexie-gamification.ts` | XP / rozetler / seri |
| `gamification/lesson-xp-dexie.ts` | ders XP kuralı |
| `gamification/missions-dexie.ts` | günlük görevler |
| `lessons/lesson-progress-dexie.ts` | ders ilerlemesi |
| `lessons/element-errors-dexie.ts` | öğe düzeyinde hata takibi (SRS) |
| `content/content-loader-dexie.ts` | içerik setleri |

Taşınan yapay zeka + oturum mantığı `storage/ai/` altındadır:

| Modül | Sorumluluk |
|---|---|
| `ai/prompts.ts` | 42 hücreli sistem istemi matrisi |
| `ai/step-evaluator.ts` | çift istemli adım değerlendirme taşıması |
| `ai/session-flow.ts` | başlat + mesaj orkestrasyonu |
| `ai/ai-providers.ts` | Anthropic/OpenAI/Gemini HTTP istemcileri |

Değerlendirme / takip / araçlar mantığı `storage/services/` altındadır:

| Modül | Sorumluluk |
|---|---|
| `services/assessment.ts` | 12 soruluk paket + profil hesaplayıcı |
| `services/tracking.ts` | toplayıcı + buildCommitFromSession |
| `services/tools.ts` | rankTools + buildSpacedRecommendations |

Paketlenmiş veriler `frontend/src/data/` dizininde yaşar:

- `assessment-questions.json` - arka ucun `QUESTIONS` listesinden
  olduğu gibi dışa aktarılmış (12 soru, çok dilli).
- `session-prompts.json` - arka ucun `_PROMPTS` sözlüğünden olduğu
  gibi dışa aktarılmış (6 yöntem × 7 adım).

## Dexie veri bütünlüğü

IndexedDB çok sekmeli ve asenkrondur; saf bir al-yay-yaz (get-spread-put)
eş zamanlı güncellemeleri kaybeder. DexieStorage şunları kullanır:

- **Atomik değişiklik, asla korumasız oku-değiştir-yaz değil.** Yerinde
  alan güncellemeleri için `table.modify(...)`, tam değiştiren bir
  `update`'i sarmak için `db.transaction("rw", ...)`.
- **DB düzeyinde son güvence olarak benzersiz indeksler** (ör. tekil
  kayıtlarda `&user_id`, rozetlerde `&key`, `userBadges` üzerinde
  bileşik `&[user_id+badge_id]`).
- **Yalnızca ekleyen ileri geçişler.** Yeni bir indeks ya da tablo Dexie
  şema sürümünü yükseltir; yükseltme var olan satırları doldurur /
  yinelenenleri ayıklar. Var olan bir sürümün store'ları asla yerinde
  değiştirilmez - bunun yerine yeni bir `version(n)` eklenir.

## Yedek biçimi

Yedek bir `.alb` dosyasıdır - tek bir JSON dökümü değil, bir ZIP. Tablo
verilerinin yanında, frontend'in her iki depolama modunda da kendisinin
yakalayıp uyguladığı bloklar taşır (liste
`frontend/src/lib/backup/portableBackup.ts` içindedir); örneğin
localStorage anlık görüntüsü, `plugin_settings` (bağlı içerik depoları,
kullanılmış davetler, Öğrenme deposu anahtarı gibi; bir deponun token'ı
ve deponun klasörü taşınmaz) ve `ai_validation_results` (önbelleğe
alınmış yapay zeka içerik denetimi raporları, API modunda boş). Her tam
yedek yolu `exportPortableBackup` / `restoreClientSnapshots` üzerinden
geçer; tablo mantığı `storage/backup/` altındadır. Kaynağının hâlâ
sunduğu indirilmiş bir set, `content_sets` yerine `content_set_refs`
içinde taşınır (kaynak, set kimliği, sürüm) ve geri yükleme onu yeniden
indirir; kendi setleriniz ve başka hiçbir şeyin geri getiremeyeceği
setler `content_sets` içinde kalır
(`frontend/src/lib/backup/references/contentReferences.ts`).

## Üçüncü bir depolama arka ucu ekleme

`IStorageService`'i istediğiniz kalıcılık katmanıyla uygulayın
(Supabase, Firestore, özel bir REST API). `storage/index.ts`'in
fabrikasına kaydedin:

```typescript
if (mode === "supabase") {
  cachedStorage = supabaseStorage;
}
```

`storage/types/core/service.ts` içindeki `StorageMode` türüne modu
ekleyin:

```typescript
export type StorageMode = "api" | "dexie" | "supabase";
```

Ayarlar arayüzünün depolama modu bölümüne bağlayın. Başka dosya
değişikliği gerekmez - sayfalar hâlâ `getStorage()` üzerinden gider.

## Tarayıcı doğrudan AI çağrıları

`storage/ai/ai-providers.ts` üç sağlayıcı istemcisi uygular:

- **Anthropic** - `https://api.anthropic.com/v1/messages` adresine
  `anthropic-dangerous-direct-browser-access: true` başlığıyla POST
  yapar. Bu, Anthropic'in tarayıcı arayanlara yönelik açık katılım
  seçeneğidir; olmadan CORS reddeder.
- **OpenAI** - `https://api.openai.com/v1/chat/completions` adresine
  `Authorization: Bearer ${apiKey}` ile POST yapar. CORS varsayılan
  olarak açıktır.
- **Gemini** - `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}`
  adresine POST yapar. Sorgu parametresi kimlik doğrulaması, sistem
  alanı yok; sistem mesajları ilk kullanıcı dönüşüne katlanır.

Her üçü de hataları `ApiError(status, "Provider: detail")` olarak
normalleştirir; böylece mevcut frontend toast / GitHub Issue deneyimi
dallanma olmadan bunları işler.

## Dexie modunda neden düz metin API anahtarları?

Dexie modunda kullanıcının API anahtarı IndexedDB düz metninde
(`UserSettings.api_key_{provider}`) bulunur. Kabul edilebilir tehdit modeli:

- Veriler hiçbir zaman kullanıcının kendi cihazından çıkmaz.
- AI sağlayıcı, anahtarı gören TEK ağ uç noktasıdır.
- IndexedDB'de şifrelemek, ya oturum başına bir parola istemi gerektirir
  (kullanıcı deneyimi düşman) ya da uygulamaya paketlenmiş sabit bir
  anahtar gerektirir (güvenlik göstermeliği - saldırganın paketi var).

Sunucu modu davranışı farklıdır: API anahtarları beklemede Fernet
şifrelemesiyle geçer (`ADAPTIVE_LEARNER_SECRET_KEY`). ApiStorage
hiçbir zaman düz metni görmez.

Her iki mod da sağlayıcı başına
kaynak ilişkilendirmesi sunar
(`UserSettings.key_source_anthropic | openai | gemini`), böylece
arayüz "Anahtar kaynağı: secrets.yaml" / "ortam" / "Ayarlar"
şeklinde gösterebilir. Dexie modunda kaynak `settings` veya `none`'a
daralır; tarayıcı sandbox'u dosya sistemi erişimine sahip olmadığından
`secrets.yaml` bir masaüstü / sunucu modu kavramıdır.

## Mod çözümleme

`storage/index.ts` modu şu sırayla çözümler:

1. Derleme zamanındaki `VITE_STORAGE_MODE === "dexie"` - yalnızca Dexie
   kullanan bir dağıtımın (GH Pages / kurulu PWA) arka ucu yoktur; bu
   yüzden bu değer belirleyicidir ve kayıtlı her tercihin önüne geçer.
   Eski, kayıtlı bir `"api"` seçimi orada hiçbir zaman karşılanamaz ve
   her istek 404 döndürürdü.
2. `localStorage["adaptive-learner.storage_mode"]` - kullanıcının
   Ayarlar'daki seçimi; yalnızca derleme salt Dexie derlemesi DEĞİLSE
   dikkate alınır.
3. `VITE_STORAGE_MODE` (başka herhangi bir değer) - derleme zamanı
   varsayılanı.
4. Geri dönüş: `"api"` (yerel geliştirme varsayılanı).

Sonuç, sayfanın ömrü boyunca önbelleğe alınır. Test kodu
`_resetStorageCacheForTests()` aracılığıyla sıfırlayabilir.
