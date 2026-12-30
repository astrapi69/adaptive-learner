<!-- Translation: AI-generated, pending native review -->

# Mimari

Adaptive Learner, 4 katmanlı, eklenti güdümlü bir uygulamadır.

```
┌─────────────────────────────────────────────────────────────┐
│ Frontend           React 19 + TypeScript 6 + Vite 8 +       │
│                    Vitest 4 + Dexie 4 (IndexedDB) + TipTap  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ /api/*
┌─────────────────────────────────────────────────────────────┐
│ Backend            FastAPI ^0.136 + SQLAlchemy ^2.0 +       │
│                    Pydantic v2 + Alembic + Fernet           │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ hookspecs
┌─────────────────────────────────────────────────────────────┐
│ PluginForge        ^0.10.0 (external PyPI; identity-gated   │
│                    via target_application)                  │
└─────────────────────────────────────────────────────────────┘
                            ↑↓ entry_points
┌─────────────────────────────────────────────────────────────┐
│ Plugins            one Poetry package each under plugins/;  │
│                    the catalogue and tiers live in CLAUDE.md│
└─────────────────────────────────────────────────────────────┘
```

Yeni özellikler, çekirdeğe dokunan şeyler dışında (kullanıcılar
/ projeler / ayarlar / müfredat / konular / dersler / yedek /
senkronizasyon / sistem / içe aktarma) DAIMA bir eklentiye aittir.

## Çift depolama (v0.7.0)

Frontend'in, destek deposunun seçildiği tek bir dikişi vardır:
`getStorage(): IStorageService`. İki uygulama tek bir sözleşmeyi
karşılar:

- **`apiStorage`** (varsayılan): FastAPI arka ucuyla konuşan
  `api/client.ts` etrafında ince bir sarmalayıcı.
- **`dexieStorage`** (yerel-öncelikli): SQLAlchemy modellerini
  yansıtan tam IndexedDB yığını. AI çağrıları `storage/ai/` ad alanı
  aracılığıyla doğrudan tarayıcıdan yapılır.

`IStorageService` (`storage/types/core/service.ts`) ad alanlarını açığa
çıkarır (users, projects, settings, assessment, session with streaming,
tracking, tools, curricula, topics, lessons, plugins, imports, system,
backup, export, subjects, tags, projectTaxonomy, gamification, anki,
pronunciation, notebooklm, contentLoader, lessonProgress, elementErrors,
pluginSettings, learningRepo, missions, github). Her iki depo da her
yöntemi uygular. `DexieStorage`, `storage/dexie/`,
`storage/gamification/`, `storage/lessons/`, `storage/content/` vb.
altında alan başına ad alanı modüllerine bölünmüştür - tek bir dev dosya
değildir.

Factory, `localStorage["adaptive-learner.storage_mode"]`'u, ardından
`VITE_STORAGE_MODE`'u (GH Pages derlemesi tarafından ayarlanan)
okur ve varsayılan olarak `api`'ye döner. Modları değiştirmek
canlı takas değildir: Ayarlar sayfası seçimi kalıcı olarak
kaydeder ve yeniden yükleme gerektiğini bildiren bir bildirim
gösterir.

## Üç katmanlı sırlar (v1.20.0 / Aşama 34)

```
env vars            > secrets.yaml         > Fernet DB column
ADAPTIVE_LEARNER_*    ~/.config/...yaml      api_key_<provider>
```

Her AI çağrısı, `services/settings.resolve_api_key` aracılığıyla
zinciri yürütür:

1. `ADAPTIVE_LEARNER_<PROVIDER>_API_KEY` env değişkeni.
2. `~/.config/adaptive_learner/secrets.yaml` içinde
   `ai.<provider>.api_key_encrypted` / `ai.<provider>.api_key`.
3. Fernet ile şifresi çözülmüş DB sütunu.
4. `None` - AI çağrısı arayüze bir hata gösterir.

Kaynak atıfı, `UserSettingsOut.key_source_*` üzerinde
(`env` / `secrets_yaml` / `settings` / `none` enum) yaşar.
Ayarlar arayüzü, kaynak env veya secrets_yaml olduğunda
Kaydet / Kaldır'ı devre dışı bırakır.

Aynı zincir, sağlayıcı başına `default_model` geçersiz kılmalarına
da uygulanır; `secrets.yaml`, Aşama 34 tasarımı uyarınca
arayüz geçersiz kılmasını geçersiz kılar (dosya yapılandırması,
güç kullanıcıları için arayüzü yener).

## Eklenti yapısı

```
plugins/adaptive-learner-plugin-<name>/
  adaptive_learner_<name>/
    plugin.py     # <Name>Plugin(BasePlugin), hook implementations
    routes.py     # FastAPI router (delegates to service functions)
    <module>.py   # business logic
  tests/
    test_*.py     # pytest tests
  pyproject.toml  # entry point: [project.entry-points."adaptive_learner.plugins"]
```

- Eklenti sınıfı `BasePlugin`'den (pluginforge) miras alır.
- İş mantığı, routes.py'de DEĞİL, kendi modüllerinde yaşar.
- routes.py yalnızca temsil eden FastAPI uç noktalarını içerir.
- Hook spec'leri `backend/app/hookspecs.py`'de yaşar.
- Eklenti bağımlılıkları sınıf özelliği olarak: `depends_on =
  ["session"]`.
- Tüm eklentiler ücretsizdir (MIT). Lisanslama katmanı yoktur.

## Hook'lar (`backend/app/hookspecs.py`'deki 10 spec)

| Hook | Ne Zaman | İlk sonuç? |
|---|---|---|
| `get_assessment_questions(lang)` | Değerlendirme sayfası yüklemesi | liste |
| `calculate_profile(answers)` | Değerlendirme gönderme | liste |
| `create_session_prompt(...)` | Her sohbet dönüşü | evet |
| `ai_complete(messages, model, api_key, max_tokens)` | Standart AI çağrısı | evet (sağlayıcı, model önekine göre yönlendirir) |
| `ai_complete_async(...)` | Paralel döngü sınırı değerlendirmesi (v1.5.0) | evet |
| `ai_complete_stream(...)` | Akışlı oturum yanıtı (v1.6.0) | evet |
| `recommend_method_switch(...)` | Pano + Oturum | liste |
| `on_session_complete(session, rating)` | Oturum sonu | yayın |
| `get_progress_summary(project_id)` | Pano widget'ları | yayın |
| `get_tool_recommendations(profile, lang)` | Pano araçları | yayın |

## Veri akışı

```
UI (React) → IStorageService
            → (API mode) FastAPI router → service → SQLAlchemy → SQLite
            → (Dexie mode) Dexie table → IndexedDB
            ↓
            AI orchestrator → resolve_api_key (env > yaml > DB)
                            → pluginforge → provider plugin's ai_complete*
                            → Anthropic / OpenAI / Gemini / Perplexity SDK
```

Tek yönlü. Yönlendiricilerden doğrudan DB erişimi yok. Çekirdek istek
servisleri DB'ye yalnızca bir **repository** arayüzü üzerinden ulaşır
(`backend/app/repositories/`, `deps.py` içinde bir araya getirilir);
repository paketi HTTP içermez ve alan varlıkları döndürür. Eklentiler
hâlâ doğrudan SQLAlchemy `Session` kullanır (repository geçişinin 2.
aşaması beklemededir). Arka uçta frontend kodu yok.

## Hata yönetimi

```
Frontend       ApiError (status + detail) → toast for the user
API client     HTTP error → converted to ApiError
Router         Thin, catches nothing. Global exception handler maps.
Service        Throws AdaptiveLearnerError subclasses
Plugin         Throws PluginError(plugin_name, message)
External       ExternalServiceError(service, message) for provider SDKs
```

Servisler ASLA `HTTPException` fırlatmaz; yönlendiriciler HİÇBİR
ŞEY yakalamaz. `main.py`'deki global istisna işleyicisi, alan
hatalarını HTTP durum kodlarına eşler. Tam desen için
`.claude/rules/code-hygiene.md`'ye bakın.

## Kalıcılık

- Arka uç: SQLAlchemy + SQLite. `backend/migrations/versions/`
  içinde Alembic migrasyonları.
- Senkronizasyon yüzeyi: `sync_service.ALL_SYNC_TABLES` içindeki her tablo;
  bir tablonun yalnızca ekleme olarak mı yoksa değiştirilebilir
  olarak mı senkronize edildiğini `backend/app/services/sync_tables.py`
  içindeki `TableSpec.append_only` belirler. Tabloların kendisi,
  bölümlere göre: [Veri modeli](data-model.md).
- Senkronizasyonda API anahtarı yok (#3854): `SYNC_SECRET_TABLES`
  içindeki tablolar (`api_key_backups` geri alma önbelleği) ve
  `user_settings` tablosunun `api_key_*` alanları
  (`EXCLUDED_USER_SETTINGS_FIELDS`, yedeklemenin kullandığı liste) hiçbir
  yönde senkronizasyondan geçmez; tarayıcı tarafındaki filtre
  `frontend/src/storage/sync/sync-secrets.ts` içindedir.
- Yedek biçimi: JSON; API anahtarları dışa aktarmada çıkarılır;
  geri yükleme bir birleştirmedir.
- Test yalıtımı: üretim veri dizinleri
  `.adaptive-learner-production` işaretçisi taşır; bir test bunu
  görürse, çalıştırma `pytest.exit(returncode=2)` ile iptal edilir.

## Frontend yapısı (dev klasörler bölündükten sonra)

Klasörler konuya/alana göre gruplanır; her birinin bir barrel dosyası
(`index.ts`) + üst klasörde yeniden dışa aktarımı vardır:

```
frontend/src/
  api/          FastAPI client (the only place fetch() lives)
  components/   UI, grouped by concern: dashboard/ lesson/ exercises/
                content/ settings/ nav/ progress/ session/ import/ ...
  features/     feature-strategy gating (useFeatureAvailable, featureConfig)
  hooks/        React hooks
  lib/          business logic, grouped by domain: lesson/ srs/ ai/
                adaptive/ review/ gamification/ content/ learning-path/ ...
  pages/        route components + content/ dashboard/ lesson/
                learning-path/ onboarding/ system/ subdirs
  shared/       app-independent reusable components
  storage/      dual storage; see the Storage layer page. Subdirs:
                dexie/ backup/ content/ gamification/ lessons/ ai/
                anki/ sync/ services/ types/
  styles/       design tokens + per-theme CSS
```

## Gezinme

Ana gezinme tek bir tipli listedir (`components/nav/nav-targets.ts`) ve
yeniden kullanılabilir bir `NavGroup` ile gruplanmış girdiler olarak
gösterilir: **Öğren** (Pano, Öğrenme yolu, Oturum), **İçerik**
(`/content`), **İlerleme** (`/progress`), ardından Ayarlar ve Yardım.
Masaüstünde üst çubuk, dar genişliklerde hamburger çekmecesi olarak
görünür - tek bir renderer, iki sunum. Mobil `BottomTabBar` (Öğren,
İçerik, Öğrenme yolu, İlerleme, Daha fazla; Daha fazla, Ayarlar ve Yardım
için bir alt sayfa açar) menü konumu ayarıyla (`useNavPosition`,
varsayılan `"top"`) isteğe bağlı açılır; dersler sırasında ve giriş
akışında gizlenir. Birkaç sayfa sekmeli merkezlerdir:

- **Pano** - Genel Bakış / Etkinlik / Görevler sekmeleri
  (`DashboardOverviewTab` / `DashboardActivityTab` /
  `DashboardMissionsTab`; yalnızca etkin sekme mount edilir).
- **ProgressHub** (`/progress`) - Genel bakış / İstatistikler / Yollarım.
- **ContentHub** (`/content`) - Keşfet / İçeriğim / İçe aktar / Oluştur;
  sırasını kullanıcı belirler (`contentTabOrderPref.ts`).

Eski bağlantılar yönlendirmelerle çalışmaya devam eder (`/statistics` →
`/progress?tab=stats`, `/curriculum` → `/progress?tab=paths`,
`/discover` → `/content?tab=discover`, `/import` →
`/content?tab=import`).

## Tema

Her görsel özelliği CSS değişkeni olarak tanımlı tasarım token'ları
belirler - 12 tema dosyası (`light`, `dark`, `ocean`, `forest`,
`high-contrast`, `sepia` + önerilen WCAG-AA hazır temaları
`catppuccin-latte/-mocha`, `supabase`, `graphite`, `soft-pop`,
`amethyst-haze`) ve işletim sistemini izleyen bir `auto` modu. Kanonik
token kümesi her tema için bir kez `frontend/src/styles/themes/theme-*.css`
içinde yaşar; temadan bağımsız token'lar `global.css` içindedir.
**Tailwind CSS v4 + shadcn/ui** benimsenmiştir (v1.54.0+, aşamalı geçiş):
yardımcı sınıflar CSS değişkenlerini bir `@theme` köprüsüyle kullanır, bu
yüzden her tema otomatik olarak yeniden renklenir. Yeni UI, Tailwind
yardımcı sınıflarını (token tabanlı) kullanır; sabit kodlanmış renk
yoktur, bunu `no-hardcoded-colors.test.ts` denetler.

## Mobil / PWA

`@media (max-width: 768px)`, kanonik mobil geçiş noktasıdır
(hamburger çekmecesi, 44×44 dokunmatik hedefler, yığılmış düzenler).
`@media (max-width: 360px)`, aşırı dar güvenlik ağıdır.
Masaüstü stilleri ≥769px değişmez.

Servis çalışanı (Workbox via vite-plugin-pwa): GET `/api/`'de
4s zaman aşımı, 24h LRU, 60 girdi sınırıyla NetworkFirst.
Mutasyona uğrayan `/api/`, NetworkOnly'dir.
