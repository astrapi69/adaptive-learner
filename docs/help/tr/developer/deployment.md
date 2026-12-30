<!-- Translation: AI-generated, pending native review -->

# Dağıtım

Dört dağıtım modu gönderilir:

| Mod | Nerede | Arka uç | AI çağrıları | Anahtar kaynağı |
|---|---|---|---|---|
| Yerel geliştirme | `make dev` | :18001'de FastAPI | Sunucu tarafı | env / secrets.yaml / DB |
| GitHub Pages | `astrapi69.github.io/adaptive-learner/` | Hiçbiri (Dexie) | Tarayıcı doğrudan | DB (IndexedDB) |
| Masaüstü başlatıcısı | PyInstaller ikili (Docker tabanlı) | Docker konteynerinde FastAPI | Sunucu tarafı | `.env` (otomatik oluşturulur) / Ayarlar UI |
| Docker | Docker Compose kendi kendine barındırma | Konteynerdeki FastAPI | Sunucu tarafı | env / Ayarlar UI |

## Yerel geliştirme

```bash
make dev
```

18001 portunda arka ucu (FastAPI + uvicorn `--reload`) ve 15174
portunda frontend'i (Vite dev sunucusu) paralel olarak başlatır.
Her ikisini de durdurmak için bir kez Ctrl-C basın.

Her iki port da yapılandırılabilir: `ADAPTIVE_LEARNER_PORT` (arka uç) ve
`ADAPTIVE_LEARNER_FRONTEND_PORT` (frontend) değişkenlerini ortamda
geçersiz kılın ya da `make BACKEND_PORT=… FRONTEND_PORT=… dev`
çalıştırın. Varsayılanlar (18001 / 15174) bilerek standart dışıdır;
böylece Adaptive Learner, 8000 / 5173'e zaten bağlı olan diğer
projelerle yan yana çalışır.

Frontend'in Vite proxy'si `/api/*`'yi arka uca yönlendirir,
bu nedenle frontend her zaman `/api`'yi temel URL olarak kullanır -
yerel geliştirme için CORS yapılandırması gerekmez.

Arka plan modu için:

```bash
make dev-bg     # detached
make dev-down   # stop
```

## GitHub Pages (yalnızca Dexie)

`.github/workflows/deploy-gh-pages.yml`, frontend'i şunlarla derler:

- `VITE_BASE="/adaptive-learner/"` - her varlık URL'sine sayfa başına
  Pages yolunu önek olarak ekler.
- `VITE_STORAGE_MODE="dexie"` - DexieStorage'ı varsayılan mod olarak
  sabitler.
- `VITE_API_BASE=""` - işaret edilecek arka uç yok.

İş akışı, `main`'e (gitflow'da release dalı) her push'ta ve manuel
tetiklemede çalışır. Derleme
sonrası, SPA-yönlendirici geri dönüşü için `dist/index.html`'yi
`dist/404.html`'ye kopyalar, ardından yayınlamak için
`actions/upload-pages-artifact@v5` + `actions/deploy-pages@v5`
kullanır.

Sonuç tamamen statik, arka uçsuz bir derlemedir: kanonik verileri
IndexedDB'de DexieStorage tutar, yapay zeka çağrıları tarayıcıdan
doğrudan sağlayıcıya gider ve ders içeriği derlemeye paketlenir; bu
yüzden site çevrimdışı çalışır.

GitHub Pages bir sitenin kendi HTTP başlıklarını belirlemesine izin
vermez; bu yüzden Pages derlemesi kendi politikasını getirir:
`frontend/index.html`, `<meta>` ile resimleri ve medyayı birkaç
kaynakla, örneğin kendi origin'i ve `https://raw.githubusercontent.com`
ile sınırlayan bir Content-Security-Policy tanımlar (tam değer
dosyadadır); referrer politikası da `no-referrer`'dır. API modu aynı
`img-src`/`media-src` değerlerini başlık olarak gönderir
(`backend/app/frontend_static.py`). Bir özellik, politikanın adını
vermediği bir host'tan resim ya da medya yüklerse tarayıcı bunu
engeller; Pages derlemesinde de API modunda da. Yayınlamadan önce
`scripts/check_external_hosts.py`, derlenen doküman sitesini üçüncü
taraf kaynaklarına karşı tarar.

Site URL'si `https://astrapi69.github.io/adaptive-learner/`'dır.
Özel alan adı kullananlar, `frontend/public/`'a alan adıyla bir
`CNAME` dosyası ekler; GitHub'ın alana duyarlı Pages yönlendirmesi
geri kalanını halleder.

## Docker Compose (tam yığın)

İki compose dosyası vardır:

- `docker-compose.yml` (geliştirme): kaynak ağacını bağlar, uvicorn
  `--reload` ve Vite dev sunucusunu çalıştırır ve geliştirme portlarını
  yayımlar (arka uç `${ADAPTIVE_LEARNER_PORT:-18001}`, frontend
  `${ADAPTIVE_LEARNER_FRONTEND_PORT:-15174}`).
- `docker-compose.prod.yml` (üretim), `make prod` tarafından kullanılır:

```bash
make prod        # docker compose up -d
make prod-down   # docker compose down
```

`docker-compose.prod.yml` **tek bir servis, `app`** içerir (#2058
sonrası tek konteyner - nginx yok, ayrı bir frontend konteyneri
yok):

- **FastAPI (Python 3.12-slim imajı)** hem derlenmiş frontend statik
  dosyalarını (SPA geri dönüşü, 50M gövde sınırı ve gzip middleware
  olarak yaşar - emekliye ayrılan nginx servisinin özellik kümesi) hem de
  `/api/*`'yi `--workers 2` ile, iç port
  `${ADAPTIVE_LEARNER_BACKEND_PORT:-8000}` üzerinde sunar. İç port, host'ta
  yayımlanandan bağımsız bir uygulama ayrıntısıdır.
- Host'ta yayımlanan port
  `${ADAPTIVE_LEARNER_BIND_ADDRESS:-127.0.0.1}:${ADAPTIVE_LEARNER_PUBLIC_PORT:-8501}`
  değeridir ve doğrudan arka uç portuna eşlenir - kullanıcının tarayıcıda
  ulaştığı adres budur. Varsayılan loopback'tir; dışarı açmadan önce
  aşağıdaki `ADAPTIVE_LEARNER_BIND_ADDRESS` maddesine bakın.
- `/app/data`'ya bağlanan **adlandırılmış `adaptive-learner-data`
  birimi** (`ADAPTIVE_LEARNER_DATA_DIR` ile ayarlanır), konteyner yeniden
  kurulumlarında korunur. DB `$DATA_DIR/adaptive_learner.db`, yüklemeler
  `$DATA_DIR/uploads/` altındadır.

İmaj, **root olmayan bir kullanıcıyla** çalışır (`adaptive_learner`,
`backend/Dockerfile` içinde oluşturulur).

`install.sh` ve `install.ps1`, son kullanıcılar için curl-pipe
yükleyicileridir - etiketli sürümü klonlar (git yoksa yedek yol olarak
tarball indirir), `ADAPTIVE_LEARNER_SECRET_KEY`'i ayarlar ve
`docker compose up` çalıştırır. `start.sh`, bunun yereldeki karşılığıdır:
Docker'ı denetler, `.env` yoksa `.env.example`'dan rastgele bir gizli
anahtarla `.env` oluşturur ve üretim yığınını başlatır.

Yükleyiciler, sürüm zamanında `install.sh.template` /
`install.ps1.template` artı `backend/pyproject.toml`'ın sürümünden
yeniden oluşturulur (bkz. `scripts/sync_versions.py`). Oluşturulan dosyaları doğrudan düzenlemeyin.

## Üretim için yapılandırma

Üretim için dört şey önemlidir:

1. **`ADAPTIVE_LEARNER_SECRET_KEY`**: sabit bir Fernet anahtarı
   olmalıdır. Bir kez oluşturun, güvenli bir yerde saklayın
   (HashiCorp Vault, AWS Secrets Manager, mühürlü bir `.env`).
   Onu kaybetmek, tüm şifreli API anahtarlarını okunamaz hale
   getirir. Uygulama, ayarlanmamışsa başlatmada sert biçimde
   başarısız olur (sessiz varsayılan yok). Docker yığınında `start.sh` /
   başlatıcı, `.env` yoksa ilk çalıştırmada ona rastgele bir anahtar
   yazar.
2. **`ADAPTIVE_LEARNER_CORS_ORIGINS`**: virgülle ayrılmış izin
   verilen kaynak listesi. Varsayılan izin vericidir; üretim için
   sıkılaştırın.
3. **`ADAPTIVE_LEARNER_DEBUG`**: üretimde ayarlanmamış / false
   bırakın. Debug modu, hata yanıtlarında yığın izlerini açığa
   çıkarır.
4. **`ADAPTIVE_LEARNER_BIND_ADDRESS`**: varsayılan `127.0.0.1`,
   yani yayımlanan porta yalnızca host'un kendisinden erişilebilir.
   Uygulamada kimlik doğrulaması yoktur - `0.0.0.0` bağlamayı
   yalnızca bilinçli olarak, güvenilir bir ağda ya da kendi kimlik
   doğrulama katmanının (basic auth'lu reverse proxy, VPN) arkasında
   yapın.

Konteynerler için env değişkenleri deyimsel enjeksiyon kanalıdır.
`~/.config/adaptive_learner/secrets.yaml` katmanı, masaüstü /
başlatıcı kullanımı için tasarlanmıştır; birkaç env değişkeni
yerine tek bir yapılandırma dosyasını tercih ediyorsanız onu
bir konteynere bağlayabilirsiniz.

## Masaüstü başlatıcısı (platformlar arası, Docker tabanlı)

`launcher/`, PyInstaller tabanlı tek ikili bir masaüstü
başlatıcısıdır. Gömülü bir sunucu **değildir** - yayımlanmış
`docker-app-launcher` motoru etrafında ince bir sarmalayıcıdır ve
`launcher/launcher.json` ile yapılandırılır. Gönderilen
yapılandırma **image modunda** (`deployment_mode: "image"`)
çalışır: başlatıcı, hazır derlenmiş ve doğrulanmış sürüm
imajını (`ghcr.io/astrapi69/adaptive-learner:<version>`, gömülü
uygulama sürümüne sabitlenmiş) çeker ve Docker konteyneri olarak
başlatır - yerelde hiçbir şey derlenmez, kaynak kod olarak indirilmez ve
çıkarılmaz. Akış bilerek doğrusaldır:

1. Docker'ın kurulu olduğunu ve çalıştığını denetle (değilse açık hata
   pencereleri kullanıcıyı Docker'ı kurmaya/başlatmaya yönlendirir).
2. Henüz yoksa, sabitlenmiş sürüm imajını GHCR'den çek.
3. Konteyneri, `/app/data`'ya bağlanan adlandırılmış
   `adaptive-learner-data` birimiyle başlat; böylece veriler
   güncellemelerde korunur.
4. Arka ucun sağlık denetimini bekle, ardından kullanıcının varsayılan
   tarayıcısını yayımlanan portta aç.
5. Kullanıcı durdurduğunda konteyneri durdur.

Başlatıcı, hedef sürümü gömer (`__version__` değişmezi + spec
dosyası tarafından derleme zamanında yazılan `_build_info.py`; tek
kaynak `backend/pyproject.toml`'dur). Motor ayrıca GitHub Releases
API'sine karşı **arka planda bir güncelleme denetimi** yürütür
(`launcher.json` içindeki `update_check_enabled` ile etkinleştirilir):
`/repos/.../releases/latest`'i sorgular ve yalnızca kesin olarak daha
yeni bir sürüm varsa kullanıcıya bildirir. Denetim herhangi bir hatada
(ağ yok, GitHub kapalı, hız sınırı, bozuk yanıt) sessizce başarısız olur;
başlatıcıyı asla engellemez ya da kesintiye uğratmaz.

GitHub Actions, sürüm başına üç ikili derler:

- `launcher-linux.yml` → `adaptive-learner-launcher` (Linux)
- `launcher-macos.yml` → `adaptive-learner-launcher` (macOS)
- `launcher-windows.yml` → `adaptive-learner-launcher.exe`

Başlatıcı bilerek birincil dağıtım kanalı değildir (o Docker'dır).
Compose komutları yazmadan "çift tıklayıp kurma" deneyimi isteyen
kullanıcılar için vardır.

Tam üç katmanlı yapılandırma zinciri (proje YAML < kullanıcı
katmanı < env değişkenleri) `docs/configuration.md`'de
belgelenmiştir.

## CI/CD mimarisi

Her iş akışı yalıtılmış olarak çalışır; aralarında paylaşılan
durum yoktur:

| İş Akışı | Tetikleyici | Ne Yapar |
|---|---|---|
| `ci.yml` | `develop`, `main` dallarına push / PR | Testler + lint + tsc |
| `coverage.yml` | günlük zamanlama, manuel tetikleme | Kapsam HTML + xml (arka uç, frontend, eklenti başına) |
| `release-gate.yml` | `v*.*.*` etiketi push'u, manuel tetikleme | Sürüm pin sapma denetimi |
| `deploy-gh-pages.yml` | `main`'e push, manuel tetikleme | GH Pages derleme + dağıtım |
| `launcher-{linux,macos,windows}.yml` | `main`'e push (`launcher/**` yolları), manuel tetikleme | Başlatıcı ikilisini + `.sha256` derle (workflow artefaktı; sürüme sürüm sorumlusu elle ekler) |
| `dexie-smoke.yml` | günlük zamanlama, `release/**`, manuel tetikleme (PR'lerde değil) | Dexie modu rota duman kapısı |
