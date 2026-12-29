<!-- Translation: AI-generated, pending native review -->

# Dersler + SRS iç yapısı

Bu sayfa, v1.27.0-v1.31.0 içerik dersi + SRS özellik yığınının
arka uç, frontend ve iki eklenti arasında nasıl bağlandığını
belgelemektedir. Kullanıcıya yönelik genel bakış için
[`user-guide/lessons.md`](../user-guide/lessons.md)'ye bakın.

---

## Mimari genel bakış

```
┌──────────────────────────────────────────────────────────┐
│ Frontend: lesson viewer + review session                 │
│   pages/Lesson.tsx  ──→  ExerciseDispatcher  ──→  one of │
│   pages/Review.tsx           ↓               4 exercise  │
│                              ↓               components  │
│                              ↓                           │
│                   recordStepResult                       │
│                              ↓                           │
│                  elementErrors.recordBulk                │
│                              ↓                           │
└──────────────────────────────────────────────────────────┘
                              ↓
                   IStorageService boundary
                              ↓
   ┌─────────────────────┐      ┌─────────────────────────┐
   │ ApiStorage          │      │ DexieStorage            │
   │                     │      │                         │
   │ POST /api/users/    │      │ element-errors-dexie.ts │
   │   {id}/element-     │      │   mirrors the backend   │
   │   errors            │      │   service 1:1 against   │
   │                     │      │   IndexedDB             │
   └─────────────────────┘      └─────────────────────────┘
            ↓
   ┌──────────────────────────────────────────────────────┐
   │ Backend                                              │
   │                                                      │
   │  app/services/element_errors.py                      │
   │    - upsert transition matrix                        │
   │    - MASTERY_THRESHOLD = 3                           │
   │                                                      │
   │  app/services/element_srs.py                         │
   │    - 1d/3d/7d band scheduler                         │
   │    - overdue → error_count → last_error_at sort      │
   │                                                      │
   │  app/services/lesson_progress.py                     │
   │    - upsert_progress with mark_completed flip        │
   │      triggers lesson_session_unification             │
   │                                                      │
   │  app/services/lesson_session_unification.py          │
   │    - find_or_create_content_pseudo_project (lazy)    │
   │    - record_lesson_completion_session                │
   │    - fires on_session_complete via manager._pm.hook  │
   └──────────────────────────────────────────────────────┘
                              ↓
            ┌─────────────────────────────────┐
            │ Gamification plugin             │
            │   on_session_complete dispatch  │
            │     method == "content"  →      │
            │       award_xp_for_lesson_      │
            │       session (lesson formula)  │
            │     else →                      │
            │       award_xp_for_session      │
            │       (chat formula, unchanged) │
            │   badge_service.evaluate_user   │
            │     → 4 new lesson predicates   │
            └─────────────────────────────────┘
```

---

## Element düzeyinde hata takibi (v1.30.0 / Aşama 46B)

### Model

``app/models/__init__.py:ElementError`` ile
``(user_id, set_id, lesson_id, exercise_id, element_key)``
üzerinde bileşik UNIQUE kısıtlaması. Öğe anahtarları **D2** kararı
uyarınca ders kapsamındadır - iki farklı dersteki aynı kelime iki
satırdır.

```python
class ElementError(Base):
    user_id: str           # FK → users.id (CASCADE)
    set_id: str            # content set id (string, not FK)
    lesson_id: str         # content lesson id (string, not FK)
    exercise_id: str       # exercise id within the lesson
    element_key: str       # the specific word/pair/phrase
    element_type: str      # "vocabulary" | "grammar_rule"
    user_answer: str
    correct_answer: str
    error_count: int       # incremented on each wrong attempt
    correct_streak: int    # incremented on correct, reset on wrong
    last_error_at: datetime | None
    last_attempt_at: datetime
    mastered: bool         # True iff correct_streak ≥ 3
    mastered_at: datetime | None
```

``learning_sessions``'dan tasarım gereği ayrıştırılmıştır (FK
yok) - içerik dersleri, ilişkisel birleştirme yoluyla değil,
dize ile içerik seti / ders kimliklerine başvurur. Bu, tablonun herhangi
bir oturum satırından bağımsız olarak önbellek temizliklerinden sağ
çıktığı anlamına gelir.

### Upsert geçiş matrisi

``app/services/element_errors.py:upsert_element_error``,
tek mutasyon kaynağıdır. Davranış:

| Tetikleyici | Eylem |
|---|---|
| İlk görme (doğru) | Satır EKLE, ``correct_streak=1`` |
| İlk görme (yanlış) | Satır EKLE, ``error_count=1`` |
| Mevcut satır, doğru deneme | ``correct_streak += 1``; seri ``MASTERY_THRESHOLD``'a (3) ulaşırsa ``mastered=True``'ya çevir |
| Mevcut satır, ustalaşılmamış satırda yanlış deneme | ``error_count += 1``, ``correct_streak = 0`` |
| Mevcut satır, **ustalaşılmış** satırda yanlış deneme | indir: ``mastered=False``, ``mastered_at=None``, ``correct_streak=0``, ``error_count += 1`` |

Ustalık eşiği, kod düzeyi bir sabittir
(``MASTERY_THRESHOLD = 3``); **D4** kararı uyarınca SRS
semantiğine özgüdür, yapılandırma düğmesi değildir.

### Dexie aynası

``frontend/src/storage/lessons/element-errors-dexie.ts``, arka uç
servisini IndexedDB'ye karşı 1:1 yansıtır. ``IElementErrorsNamespace``
sözleşmesi her iki depolama uygulamasında aynıdır; bu yüzden Dexie modu
sürüm kapısı (``make test-dexie-smoke``) her sapmayı yakalar.

---

## SRS zamanlaması (v1.30.0 / Aşama 46C)

### Aralık politikası

``app/services/element_srs.py:next_review_due_at``, ustalaşılmamış
bir satırın sonraki incelemesini tahmin eder:

| ``correct_streak`` | Aralık |
|---|---|
| 0 | ``last_attempt_at``'dan 1 gün sonra |
| 1 | 3 gün |
| 2 | 7 gün |
| ≥ 3 | ustalaşıldı - kuyruktan hariç |

### Öncelik sıralaması

İnceleme kuyruğu uç noktası şöyle sıralar:

1. **Önce gecikmiş** (``next_review_due_at < now``,
   ``next_review_due_at > now``'dan önce gelir)
2. **Hata sayısı azalan** (daha fazla hata = daha yüksek öncelik)
3. **Son hata önce** (en son başarısızlık daha eskiden önce gelir;
   ``-last_error_at.timestamp_us`` ile mikrosaniye çözünürlüğünde)

Demet, ``tuple[int, int, int]`` döndüren ``_sort_key`` ile
anahtarlanır (v1.30.0 CI hotfix'i ``9275841``, datetime'dan tamsayı
mikrosaniyelere yapılan bir refactor'dan sonra mypy ek açıklamasını
sabitledi).

### Uç nokta

``GET /api/users/{user_id}/element-errors/review-queue``,
önceliklendirilmiş kuyruğu döndürür. Dexie tarafındaki karşılığı:
``element-errors-dexie.ts`` içindeki ``computeReviewQueueDexie``.
Pano'daki ``<ReviewQueueCard>`` widget'ı, yapılandırılmış depolama
moduna göre birini ya da diğerini çağırır ve sayıyı + gecikmiş rozetini +
tekrar oturumuna götüren bir düğmeyi gösterir.

---

## LessonProgress ↔ LearningSession birleştirme (v1.31.0 / Aşama 46F)

### Karar

v1.30.0'daki ``ElementError`` çalışması kendisini ``LearningSession``'dan
bilerek ayırmıştı. v1.31.0'ın 46F aşaması birleştirme katmanını ekler: her
içerik dersi tamamlanması artık bir ``LearningSession`` satırı yazar;
böylece mevcut oyunlaştırma + takip + seri makinesi yeni hook'lar olmadan
bunu alır.

Şekli üç karar belirler:

- **D1 (tembel sözde proje)**: ``kind="content"`` olan bir "Content
  Lessons" ``LearningProject``, ilk ders tamamlanmasında otomatik olarak
  oluşturulur (başlangıç akışında asla önceden eklenmez). Kullanıcı
  başına bir tane.
- **D2 (``method="content"``, 7. değer)**: özellikle birleştirme yolu
  için geçerli ``LearningSession.method`` değerleri kümesine eklendi.
  Diğer altı yöntem (deductive / inductive / error_based / dialogic /
  contextual / ai_adaptive) sohbet oturumlarını değişmeden kapsar.
- **D5 (yeniden kullan, genişletme)**: yeni hookspec yok.
  ``record_lesson_completion_session``, mevcut ``on_session_complete``
  hook'unu ``manager._pm.hook`` aracılığıyla tetikler. Oyunlaştırma +
  takip eklentilerinin mevcut işleyicileri, ders bir sohbet oturumuymuş
  gibi çalışır; ayrım ``method`` üzerinden yapılır.

### Şema değişikliği

```python
# app/models/__init__.py - Phase 46F.1
LEARNING_PROJECT_KIND_STANDARD = "standard"
LEARNING_PROJECT_KIND_CONTENT = "content"

class LearningProject(Base):
    ...
    kind: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default=LEARNING_PROJECT_KIND_STANDARD,
        server_default=LEARNING_PROJECT_KIND_STANDARD,
    )
```

Alembic ``0020_learning_project_kind``, sütunu ``batch_alter_table`` +
``add_column`` ve ``server_default="standard"`` ile ekler; böylece mevcut
satırlar SQLite'ta temiz biçimde doldurulur. Senkronizasyon yüzeyi sütunu
alır; ``ApiStorage`` ↔ ``DexieStorage`` gidiş-dönüşü her iki yönde de
çalışır.

### Birleştirme yardımcısı

``app/services/lesson_session_unification.py`` iki genel işlev içerir:

- ``find_or_create_content_pseudo_project(db, user_id)`` - idempotent
  arama; yalnızca bulunamazsa oluşturur.
- ``record_lesson_completion_session(db, *, user_id,
  lesson_progress_id, score_correct, score_total)`` -
  ``LearningSession`` satırını yazar, commit eder, ardından
  ``on_session_complete``'i tetikler.

İkisi de, satır ``in_progress``'ten ``completed``'a geçtiğinde
``app/services/lesson_progress.py:upsert_progress`` tarafından çağrılır.
Yardımcının kendi DB yazmaları istisnaları yukarı iletir (gerçek DB
sorunu); hook tetikleme yolu ise abone istisnalarını, oturum eklentisinin
``routes.py`` dosyasındaki ``_fire_on_session_complete`` desenine göre
sarar - oyunlaştırmadaki bir çökme, kullanıcının özet ekranında zaten
gördüğü dersi geri alamaz.

### Frontend filtresi

``frontend/src/lib/learning/learning-project.ts``,
``isStandardProject`` + ``filterStandardProjects`` işlevlerini sunar.
Filtreyi üç tüketici uygular:

- ``DashboardFilterBar.tsx`` (Pano'daki proje seçici)
- ``ExportSection.tsx`` (dışa aktarma seçici)
- ``Anki.tsx`` (Anki proje açılır listesi)

Arka uç uç noktası sözde projeyi bilerek hâlâ sunar; böylece ileride bir
"tüm etkinlik" yönetici görünümü onu isteğe bağlı olarak dahil edebilir.
Filtre bir arayüz politikası kararıdır, veri gizleme değil.

---

## Ders-formülü XP kuralı (v1.31.0 / Aşama 46E.1)

``adaptive_learner_gamification.xp_service`` şunları kazanır:

- ``compute_stars(correct, total)`` - bir puandan 0-3; bantlar
  %50 / %75 / %90. Frontend'in ``lib/lesson/lesson-summary.ts`` içindeki
  ``computeStars`` işlevini yansıtır; böylece her iki taraf aynı yıldız
  puanını hesaplar.
- ``calculate_lesson_session_xp(*, stars, first_attempt,
  streak_days)`` - saf hesaplayıcı. 30 taban + yıldız başına 10 + ilk
  denemede 3 yıldız için 20 + sohbet formülüyle aynı günlük +%25 seri
  çarpanı (7'de sınırlı).
- ``_is_first_attempt(db, lesson_progress_id)`` -
  ``LessonProgress.step_results`` JSON'ını okur ve yalnızca her adım
  satırında ``attempts == 1`` ise True döndürür.
- ``award_xp_for_lesson_session(db, *, session)`` - user_id'yi proje
  FK'sinden çözümleyen ve formülü uygulayan kalıcılık sarmalayıcısı.

Dağıtım, ``GamificationPlugin.on_session_complete`` içinde
``session["method"]``'a göre gerçekleşir. Sohbet yöntemleri
``award_xp_for_session``'da kalır. İçerik yöntemi ders formülüne
yönlendirilir. Birleştirme yardımcısından gelen oturum yükü derse özgü
anahtarları taşır (``lesson_progress_id``, ``score_correct``,
``score_total``); sohbet oturumu yükleri taşımaz. Dağıtım bir gün sızsa
bile ders XP sarmalayıcısı bu yüzden yumuşak biçimde gerilerdi - ama
``backend/tests/test_lesson_session_unification.py`` içindeki regresyon
testi tam ders ödülünü doğrular (4/4 ilk denemede tamamlama + ilk gün
serisi için 100 XP), bu yüzden bir sızıntı hemen ortaya çıkardı.

---

## Ders rozetleri (v1.31.0 / Aşama 46E.2)

``adaptive_learner_gamification.badge_service._EVALUATORS``'a dört
yeni yüklem eklendi:

| Anahtar | Yüklem | Yardımcı |
|---|---|---|
| ``first_lesson`` | ``_completed_lesson_count >= 1`` | ``LessonProgress.status="completed"`` sayar (LearningSession üzerinden değil - belirleyici olan ders satırıdır) |
| ``lessons_10`` | ``_completed_lesson_count >= 10`` | aynı |
| ``three_star_streak`` | ``_last_n_lessons_all_three_star(n=3)`` | kullanıcının son 3 tamamlanan ``LessonProgress`` satırını ``completed_at`` azalan sırayla okur; her birini ``xp_service.compute_stars`` ile hesaplar |
| ``review_master`` | ``_mastered_elements_count >= 50`` | ``ElementError.mastered=True`` sayar |

Katalog sayısı: **24 → 28** (+1 getting_started + 1 consistency + 2
depth). Mevcut ``every yaml badge has an evaluator`` simetri testi
(``backend/tests/test_gamification_badges_integration.py`` içinde) iki
liste arasındaki sapmayı yakalar.

---

## Depolama modu uyarıları

Öğe takibi + SRS zinciri **her iki** depolama modunda da aynı
şekilde çalışır - ``IElementErrorsNamespace`` sözleşmesi moddan
bağımsızdır ve Dexie modu sürüm kapısı (``/review`` dahil gezinmeyle
ulaşılan rotaları kapsar) her gerilemeyi engeller.

Ders oturumu birleştirme + oyunlaştırma yan etkileri **yalnızca API
modundadır**. Dexie modunda ders tamamlanması hâlâ ``LessonProgress``
yazar, hâlâ ``ElementError`` satırları kaydeder ve hâlâ tekrar kuyruğunu
besler - ancak ``LearningSession`` yazma + ``on_session_complete``
hook'u hiçbir zaman tetiklenmez (arka uç yok, hook yok). Dexie modu
kullanıcıları tekrar döngüsünün tamamını alır; sohbet oturumu yolundan
gelen XP / rozet ödülleri çalışmaya devam eder, ama ders tamamlamaları bu
toplama henüz katkı yapmaz.

Oyunlaştırma yan etkilerinin ileride ``DexieStorage``'a taşınması (Dexie
modundaki bir ders tamamlamanın yerelde de XP vermesi), v1.31.0 için
bilinçli olarak hedef dışıdır - ya formül uygulamasını TypeScript'te
yinelerdi ya da on_session_complete hook'u için bir service worker ara
katmanı gerektirirdi. İkisi de v1.31.0 kapsamının izin verdiğinden daha
büyük refactor'lardır.

---

## Sonraki nereden bakılır

- ``backend/app/services/element_errors.py`` - upsert geçiş matrisi.
- ``backend/app/services/element_srs.py`` - zamanlayıcı.
- ``backend/app/services/lesson_session_unification.py`` -
  sözde proje + hook tetikleme.
- ``plugins/adaptive-learner-plugin-gamification/
  adaptive_learner_gamification/xp_service.py`` -
  ``calculate_lesson_session_xp`` + dağıtım.
- ``plugins/adaptive-learner-plugin-gamification/
  adaptive_learner_gamification/badge_service.py`` -
  dört yeni yüklem.
- ``frontend/src/lib/learning/learning-project.ts`` - sözde proje
  filtre yardımcısı.
- ``e2e/dexie/dexie-mode.spec.ts`` - Dexie modu gerilemelerini önleyen
  sürüm kapısı (dersler spec'i ``/lesson/...``, tekrar spec'i
  ``/review/...`` üzerinde).

---

## Token-diff + cloze + düzeltme turu (v1.35.0 / Aşama 52)

Pasif tekrarı aktif öğrenmeye dönüştüren üç katmanlı ekleme:

**Token-diff + DiffHighlight** - Free_text ve word_tiles yanlış
cevapları artık sonuç paragrafının hemen altında
`<DiffHighlight tokens={tokenDiff(input, canonical)} />` gösterir.
Ders özetindeki alıştırma başına döküm, v1.35.0+ ile saklanan
`user_answer` varsa free_text + word_tiles için aynı farkı gösterir
(eski satırlar yalnızca doğru cevabı gösteren satıra geri döner).
Algoritma `frontend/src/lib/exercises/grading/token-diff.ts` içindedir -
saf kelime düzeyinde LCS, NFC normalleştirilmiş, büyük/küçük harfe +
aksana duyarlı.

**Cloze alıştırma türü (şema 1.1)** - beşinci ExerciseType: görünür
`___` işaretçileriyle boşluk doldurma. İki gösterim modu: `type`
(varsayılan, `<input>`) ve `select` (`distractors`'dan seçeneklerle
`<select>`). `deriveClozeAttempts` ile boşluk başına SRS dağılımı -
boşluk başına bir ElementAttempt; böylece boşluk başına ustalık takibi
temiz çalışır. Renderer:
`frontend/src/components/exercises/renderers/cloze/ClozeExercise.tsx`;
şema:
`plugins/adaptive-learner-plugin-content-loader/
adaptive_learner_content_loader/schema.py`.

**Cloze oluşturucu** - `generateClozeFromError(error,
sourceExercise, sourceCard)`, bir ElementError'dan bir cloze adımı
sentezler. Algoritma:

1. `sourceCard.token_roles` içinde `token === error.correct_answer` olan
   bir girdi varsa, o token'ı `sourceCard.front` içinde boşluk yap.
2. Yoksa, `sourceCard.front` `error.correct_answer` değerini birebir ve
   tam olarak bir kez içeriyorsa, onu boşluk yap.
3. Yoksa, kaynak free_text ise ve istemi cevabı tam olarak bir kez
   içeriyorsa, onu boşluk yap.
4. Yoksa null döndür - çağıran taraf tekrar oynatmaya geri döner.

Deterministik: aynı girdiler → bayt bayt aynı çıktı. Yapay zeka yok,
rastgelelik yok, async yok. Çeldiricilerde önce `error.user_answer` gelir
(doğru cevaptan farklıysa), ardından filtrelenmiş + yinelenenleri
ayıklanmış `sourceExercise.distractors`. Kod:
`frontend/src/lib/exercises/grading/cloze-generator.ts`.

**Ders sonu düzeltme turu** - `<CorrectionBlock />`, `LessonSummary`
içinde puan / döküm ile eylem düğmeleri arasında mount edilir. Mount
edildiğinde, az önce bitirilen dersin ElementError satırlarını okur,
ustalaşılmamış her hata için bir cloze oluşturur (sınır 5) ve
kullanıcıyı bunların içinden geçirir. Tamamlanan her cloze, asıl hatanın
kaydedildiği aynı element_key için yeni ElementAttempt satırları yazar;
böylece SRS serisi + ustalık ilerler. Tam puanda / hata yoksa / cloze
oluşturulamıyorsa kendini gizler. Kod:
`frontend/src/components/exercises/feedback/CorrectionBlock.tsx`.

**Tekrar oturumlarında cloze (Aşama 52G)** -
`synthesizeReviewLesson`'ın öğe başına dalı (`_buildReviewStep`) artık
şöyle seçer:

- free_text veya word_tiles kaynağı → cloze dene, tekrar oynatmaya geri
  dön
- matching, picture_choice, cloze → her zaman tekrar oynat

Karar ölçütleri `frontend/src/lib/review/review-lesson.ts` içinde
belgelenmiştir. Tekrar oynatma adımlarının kimlikleri `review-` ile,
üretilen cloze adımlarının kimlikleri izlenebilirlik için `review-cloze-`
ile başlar.

**Kartlarda token rolleri (Aşama 52I)** - Card üzerinde, kapalı bir
dilbilgisi rolleri enum'una sahip isteğe bağlı `token_roles:
list[{token, role}]` ek açıklaması (article / verb / noun / adjective /
preposition / gender_marker / tense_marker). Oluşturucu bunları, alt dize
eşleşmesine güvenmek yerine anlamca uygun bir boşluk seçmek için
kullanır. Rol eklemek küçük bir schema_version artışıdır - enum'u kapalı
tutun.
