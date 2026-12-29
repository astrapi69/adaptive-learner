<!-- Translation: AI-generated, pending native review -->

# Yapay zeka entegrasyonu

Adaptive Learner, her öğrenme konuşmasını gidiş-dönüş başına
en fazla **üç** yapay zeka çağrısından geçirir - akışa alınan
yanıt, adım değerlendiricisi ve (7. adımda) konu geçiş
değerlendiricisi. Dört sağlayıcı hazır olarak gelir (biri, Perplexity,
yalnızca arka uçta çalışır); yeni sağlayıcılar `ai_complete*` kanca
ailesi aracılığıyla eklenir.

## ai_complete kancası

```python
# backend/app/hookspecs.py
@hookspec(firstresult=True)
def ai_complete(
    messages: list[dict[str, Any]],
    model: str,
    api_key: str,
    max_tokens: int = 1024,
) -> str | None:
    """Return the assistant text, or None if this plugin doesn't handle ``model``."""
```

`firstresult=True`, pluggy'nin ilk None olmayan dönüşte
durduğu anlamına gelir. Her sağlayıcı eklentisi `model` ön
ekini kontrol eder ve modelin sahibiyse asistan metnini döndürür:

```python
@hookimpl
def ai_complete(
    self, messages, model, api_key, max_tokens
) -> str | None:
    if not model.startswith("claude-"):
        return None
    # ... call Anthropic API, return the text ...
```

Dört eklenti mevcuttur: `ai-anthropic` (claude-*), `ai-openai`
(gpt-*), `ai-gemini` (gemini-*) ve `ai-perplexity` (sonar-*).
Perplexity eklentisi yalnızca arka uçta çalışır (doğrudan tarayıcıdan
çağrı yapan bir istemcisi yoktur); bu yüzden API modunda kullanılabilir,
Dexie modu derlemesinde kullanılamaz.

## Async + akış varyantları

```python
@hookspec(firstresult=True)
async def ai_complete_async(messages, model, api_key, max_tokens) -> str:
    """Awaitable; same shape as ai_complete. v1.5.0+."""

@hookspec(firstresult=True)
def ai_complete_stream(messages, model, api_key, max_tokens):
    """Returns an async iterator of text deltas. v1.6.0+."""
```

`ai_complete_async`, adım değerlendirmesi + konu geçişinin
`asyncio.gather` aracılığıyla eş zamanlı olarak başlatılması
için oturum rotası tarafından adım 6→7 döngü sınırında kullanılır
(`session.yaml`'da `async_evaluation: true`).

`ai_complete_stream`, `start` / `chunk` / `done` olayları yayan
akışa alınan SSE uç noktası `POST /api/plugins/session/{id}/message/stream`'i
besler.

## Sağlayıcı seçim mantığı (v1.20.0)

Oturum rotasının `_resolve_active_key()` işlevi, üç katmanlı zinciri
yürüyen `services/settings.resolve_api_key(db, user_id, provider)`
işlevini çağırır:

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY` env değişkeni.
2. `~/.config/adaptive_learner/secrets.yaml` içinde
   `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key`.
3. Fernet ile şifresi çözülmüş `UserSettings.api_key_<provider>`.
4. `None` - çağrı arayüze `ai_error` gösterir.

`resolve_default_model(db, user_id, provider)`, model geçersiz
kılma için aynı zinciri yürütür (env > yaml > arayüz geçersiz
kılma > `DEFAULT_MODELS[provider]`).

Ardından `ai_complete*` çözümlenen değerlerle tetiklenir. Eşleşen
sağlayıcının eklentisi metni döndürür; diğerleri None döndürür
(firstresult ilk çarpmada durur).

## Çift istemli mimari (v0.5.0) + otomatik döngü (v1.4.0)

`user` rolü için her `POST /api/plugins/session/{id}/message`,
en fazla üç yapay zeka çağrısı yapar:

1. **Öğrenme yanıtı** - `ai_complete_stream` aracılığıyla akışa
   alınır. Sistem istemi `build_prompt(project, profile, method,
   cycle_step, lang)` tarafından 42 hücreli matriksten oluşturulur;
   sonuna açık bir "öğrenenin dilinde yanıt ver" yönergesi eklenir
   (`build_language_directive(lang)`, #827 - aşağıya bakın).
   `max_tokens=1024`. SSE `start` / `chunk` / `done` olayları
   yayar.
2. **Adım değerlendiricisi** - yapay zekadan alışverişi okuyup
   bir JSON kararı (`advance`, `confidence`, `reason`,
   `suggested_step`) yaymasını isteyen ayrı bir sistem istemi
   (`EVALUATION_SYSTEM_PROMPT`). `max_tokens=256`. Değerlendiricinin
   kararı `cycle_step` ilerlemesini yönetir (`confidence ≥ 0,7`
   ile geçit).
3. **Konu geçişi** - yalnızca 7. adımda. Üçüncü bir yapay zeka
   çağrısı, konunun bütünleştirilip bütünleştirilmediğini ve yeni
   bir alt konuda yeni bir döngü başlatılıp başlatılmayacağını
   değerlendirir. Oturum başına `max_cycles=5` sınırı.

Değerlendirici ayrıştırılamaz JSON döndürürse, deterministik +1
geri dönüş devreye girer (7'de sınırlandırılır) ve `fallback_used=True`
kaydedilir.

Döngü sınırı (adım 6 → 7), `asyncio.gather` aracılığıyla adım
değerlendirmesi + konu geçişini eş zamanlı olarak tetikler (~T₂
gecikme tasarrufu). Mesaj yanıtının `timings` bloğunda döndürülür
(`learning_ms`, `evaluation_ms`, `topic_transition_ms`, `total_ms`,
`parallel_saved_ms`).

## 42 hücreli istem matrisi

`plugins/adaptive-learner-plugin-session/adaptive_learner_session/prompts.py`,
`dict[method, dict[step, dict[lang, str]]]` tutar - altı yöntem,
yedi adım, iki dil, 84 hücre. Her hücre, yapay zekanın rolünü +
adımın görevini belirleyen 1-2 cümledir. Derleme zamanında bir
bağlam bloğu ("Öğrenme projesi: 'X' | Hedef: 'Y'. Profil ipucu:
…") eklenir.

Dexie modu için istemler olduğu gibi
`frontend/src/data/session-prompts.json` dosyasına aktarılır ve
`frontend/src/storage/ai/prompts.ts` tarafından yüklenir. Aynı metin,
aynı bağlam bloğu biçimi - hiçbir kayma mümkün değildir.

## Çıktı dili yönergesi (#827)

42 hücreli matris yalnızca iki dilde (de / en) yazılmıştır; diğer
arayüz dillerinden birini kullanan bir öğrenen İngilizce bir istem ve
dolayısıyla İngilizce bir yanıt alırdı. Bunu düzeltmek için, oluşturulan
sistem isteminin sonuna açık bir "öğrenenin dilinde yanıt ver" talimatı
eklenir. Talimat, öğrenenin dilini adıyla belirtir (İngilizce ad + dilin
kendi adı); böylece yapay zeka, istemin hangi dilde yazıldığından
bağımsız olarak o dilde yanıt verir. **11** arayüz dilinin tamamı
kapsanır.

Arka uç bunu
`plugins/adaptive-learner-plugin-session/.../prompts.py` içinde oluşturur
(`LANGUAGE_NAMES` + `build_language_directive(lang)`); Dexie portu
`frontend/src/storage/ai/prompts.ts` içinde bayt bayt aynıdır
(`buildLanguageDirective(lang)`), bu yüzden iki mod birbirinden asla
ayrılmaz.

## Yeni sağlayıcı ekleme

1. `plugins/adaptive-learner-plugin-ai-newprovider/` oluşturun. <!-- doc-ref-exempt: the directory the reader creates -->
2. `ai_complete` hookimpl'ini uygulayın: model ön ekini kontrol
   edin, sağlayıcının HTTP API'sini çağırın, metni döndürün.
3. Sağlayıcıyı ucuz bir varsayılan modelle
   `backend/app/services/ai_caller.py` içindeki `DEFAULT_MODELS`'a
   ekleyin; tek tablo budur (oturum eklentisi, içe aktarmalar ve ders
   doğrulaması onu okur, bir test ikinci bir kopyayı reddeder).
4. Sağlayıcı adını `app/schemas/__init__.py`'deki `AIProvider`
   enum'una ekleyin.
5. `frontend/src/lib/constants.ts`'deki `AI_PROVIDERS`'a ekleyin.
6. Dexie modu paritesi için: `frontend/src/storage/ai/ai-providers.ts`'e
   bir istemci ekleyin ve `aiComplete()` işlevinden ona yönlendirin.

Her sağlayıcı eklentisi, hookimpl + sağlayıcı çağrısını yalıtılmış
olarak test eder - bir şablon için
`plugins/adaptive-learner-plugin-ai-anthropic/tests/` bakın (sağlayıcı
HTTP çağrısı taklit edilir).

## Tarayıcı doğrudan çağrılar (Dexie modu)

Dexie modunda yapay zeka çağrısı eklenti sisteminden geçmez.
`storage/ai/ai-providers.ts` HTTP isteğini doğrudan yapar. Anthropic,
CORS ön uçuşunu geçmek için `anthropic-dangerous-direct-browser-access:
true` başlığını gerektirir; OpenAI ve Gemini doğrudan tarayıcı
çağrılarını kutudan çıkar şekilde kabul eder.

Çift istemli mantık her iki modda da aynıdır -
`storage/ai/session-flow.ts`, `aiComplete()` işlevini iki kez çağırır ve
değerlendiricinin JSON'ını arka ucun yaptığıyla aynı şekilde ayrıştırır.
Doğrudan tarayıcıdan çalışan her yapay zeka özelliği
`frontend/src/lib/ai/` (saf motorlar) ve `frontend/src/storage/ai/`
(sağlayıcı istemcileri) altında yaşar; böylece GitHub Pages dağıtımı tüm
yapay zeka yüzeyini arka uç olmadan çalıştırır.

## Güven eşiği

`backend/config/plugins/session.yaml`'ın
`step_evaluation.confidence_threshold`'u (varsayılan 0,7),
gerçek (geri dönüş olmayan) bir değerlendirici kararının gerçekten
döngü adımını hareket ettirip ettirmeyeceğine ilişkin geçit işlevi
görür. Daha muhafazakar olmak için daha yükseğe, daha hevesli
olmak için daha aşağıya ayarlayın. Geri dönüş kararları (ayrıştırma
hataları) her zaman +1 ilerlemeyi uygular.

Dexie portu bunu `storage/ai/session-flow.ts`'de sabit kodlanmış 0,7
ile yansıtır; `session-flow.test.ts` değeri `session.yaml`'dan okur ve
ikisi birbirinden ayrılırsa başarısız olur. Arayüzde bilerek bir ayar
yoktur: anahtarlar `# INTERNAL` olarak işaretlidir ve yalnızca
YAML'da değiştirilir (#3436).

## Yapay zeka alıştırma üretim hattı (EXP-036 / AIX-01..06)

Yalnızca teori içeren bir dersin alıştırmalarını yapay zeka yazabilir.
Hat `generate -> quality-gate -> balance -> feedback` şeklindedir ve
tamamı `frontend/src/lib/ai/` altındadır. Motorlar kitaplık
niteliğindedir (uygulama durumunu içe aktarmaz) ve bir sağlayıcı DİKİŞİ
(seam) alır; böylece Dexie (doğrudan tarayıcıdan) ve API yolları kendi
tamamlama işlevlerini verir:

1. **Üretme (AIX-01)** -
   `exercise-generation-prompt.ts`, istemi dersin teori adımlarından
   oluşturur; `generate-exercises.ts` yapay zekayı çağırır ve
   `exercise-generation-parser.ts` yanıtı savunmacı biçimde yapısal
   olarak geçerli kartlara ayrıştırır (kod çitli çıktıya ve giriş
   cümlelerine tolerans gösterir).
2. **Kalite kapısı (AIX-03)** -
   `exercise-quality-gate.ts` deterministik (yapay zekasız) bir
   filtredir: tekrarları, tek karakterlik cevapları, doğru cevaba eşit
   bir çeldiriciyi, üçten az çifti olan bir eşleştirme kartını vb.
   reddeder ve hafif sorunları uyarı olarak işaretler.
3. **Dengeleme (AIX-04)** -
   `exercise-distribution.ts` kartları yeniden sıralar (asla silmez);
   böylece hiçbir alıştırma türü başta aşırı yer tutmaz ve başka bir tür
   varken aynı tür art arda üç kez gelmez. `distributionGaps()` eksik
   türleri bildirir; yeniden üretme istemi bunlardan söz edebilir.
4. **Geri bildirimle yeniden üretme (AIX-05)** - kullanıcının geri
   bildirimi, bir tur daha için isteme katılır.

Yalnızca teori içeren derslerde bir **"Alıştırma oluştur" düğmesi**
görünür (AIX-02); **toplu üretim (AIX-06)** ise ders başına hattı, bir
setteki yalnızca teori içeren tüm dersler üzerinde sırayla çalıştırır
(`generate-exercises-for-set.ts` + `set-batch-deps.ts`): token bütçesi ve
hız sınırları nedeniyle sırayla; ilerlemeyi bildirir, hata veren bir
dersi atlar ve bir `AbortSignal`'a uyar (o ana kadar üretilen dersler
korunur).

## Yapay zeka içerik doğrulaması (EXP-033)

Yazılmış içerik için set genelinde yapay zeka kalite denetimleri.
Kullanıcı bir sağlayıcı + model seçer ve bir **"Yapay zekâ ile denetle"**
raporu çalıştırır:

- `content-validator.ts` **toplu** bir istem oluşturur (çağrı başına
  `VALIDATION_BATCH_SIZE` kart) ve JSON yanıtını ayrıştırır;
  `validation-runner.ts` grupları yönetir ve kart başına sonuçları aynı
  sağlayıcı dikişinin arkasında toplar. Maliyet korumaları, çalıştırma
  başına kart sayısını sınırlar; çağrı yeri bir hız sınırı uygular.
- Rapor IndexedDB'de önbelleğe alınır ve Markdown olarak dışa
  aktarılabilir (`validation-markdown.ts`); içinde "Checked with:
  <provider> <model>" biçiminde bir kaynak satırı bulunur
  (`validation-provenance.ts`).
- Bir **içerik hash'i + imza** (`content-hash.ts`,
  `validation-signature.ts`), **"Yapay zekâ denetimli" rozetinin**
  temelidir; böylece içeriği denetimden sonra değişen bir set artık
  doğrulanmış olarak gösterilmez.

## Yapılandırılmış sağlayıcılar tablosu + sağlayıcı başına Test (#810)

Ayarlar'daki yapay zeka sekmesi bir `ConfiguredProvidersTable` gösterir:
sağlayıcı başına bir satır; modeli, **maskelenmiş anahtar önizlemesi**
(ilk 4 + üç nokta + son 4, `lib/providers/maskSecret.ts` ile), etkin
sağlayıcı radyo düğmesi ve **sağlayıcı başına bir Test düğmesi**. Test,
bir üretim çağrısı **değil**, sağlayıcının **model listesi** uç noktasını
çağırır (OpenAI `/v1/models`, Gemini `/v1beta/models`, Anthropic
`/v1/models`); bu yüzden başarılı bir test hiçbir şeye mal olmaz (#800).

Maskelenmiş önizleme ayarlar yüküyle gelir (`key_preview_<provider>`):
API modunda sunucu tarafında, Dexie modunda istemci tarafında hesaplanır;
böylece tablo her iki modda da çalışır.

Model seçimi, canlı model listesini **Önerilen** + **Tüm modeller**
olarak gruplar (`lib/ai/model-recommendations.ts`): önerilen model
AİLELERİNİN küçük, statik bir listesi (kimlik öneki olarak eşleştirilir,
en yeni tarihli varyant kazanır), her sağlayıcı için aynı 2-3 iyi modeli
en üste taşır. Canlı liste aynı model listesi uç noktasıyla bulunur
(Dexie modunda `storage/ai/model-discovery.ts`; API modunda
`backend/app/services/model_discovery.py`) ve sekme başına
sessionStorage'da önbelleğe alınır.

## Özellik geçitleri (active / disabled / hidden)

Yapay zeka özellikleri merkezi bir kayıt defteri
(`frontend/src/features/featureConfig.ts`) ve `useFeatureAvailable`
hook'u (`features/useFeatureAvailable.ts`) üzerinden geçitlenir; durum,
memoize edilmiş bir `{mode, hasAiKey}` bağlamından çözümlenir. Yapay zeka
destekli her özellik (oturum başlatma/sürdürme, konuşma analizi, Anki
çıkarma, NotebookLM soruları/kılavuzu, yapay zeka ile ders üretimi,
telaffuz) `NEEDS_AI_KEY` içindedir: kullanılabilir bir anahtarla
**active**, anahtar yoksa **disabled** (neden: `api_key_required`)
görünür, asla sessizce **hidden** olmaz - bu, görünür ama devre dışı
özellik durumu politikasına uyar (#335).

## Diğer yapay zeka yüzeyleri (salt okunur özet)

Aynı yapay zeka sağlayıcı eklentilerini `ai_complete*` aracılığıyla
kullanan çeşitli oturum dışı özellikler:

- **Konuşma analizörü** (Aşama 12 / v0.9.0+) -
  `frontend/src/chat_import/analysis.ts`, içe aktarılan dökümleri
  2 mesaj örtüşmesiyle 16K karakter parçalara ayırır, parça başına
  `ai_complete` tetikler, sonuçları birleştirir. Konu / zayıflıklar /
  error_patterns / recommended_method / vocabulary çıkarır
  (v1.20.0'dan beri). Toleranslı JSON ayrıştırıcı Haiku sınıfı
  davranış bozukluklarını (kod çitli çıktı, giriş cümleleri) işler.
- **Anki çıkarma** (Aşama 30 / v1.17.0) - `plugins/.../anki/
  card_extraction.py`, bir oturumdan veya konuşmadan flash kart
  adaylarını çıkarır; `analysis_result.vocabulary` doldurulduğunda
  kelime hazinesi yolu ek yapay zeka çağrısı olmadan istemci
  tarafında çalışır.
- **NotebookLM çalışma soruları + kılavuzu** (Aşama 32 / v1.19.0) -
  `plugins/.../notebooklm/question_generator.py` + `study_guide.py`;
  toleranslı JSON ayrıştırıcı; kullanıcı tarafından düzenlenen
  sorular yeniden oluşturmayı atlar.
- **Telaffuz yargıcı** (Aşama 31 / v1.18.0) -
  `plugins/.../pronunciation.py`, hedef ifadeler oluşturur + öğrenci
  ses benzerliğini değerlendirir (uygunluk Diller konu taksonomisi
  tarafından geçit uygulanır).
