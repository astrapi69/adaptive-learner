<!-- Translation: AI-generated, pending native review -->

# Test

AdaptiveLearner'ın test disiplini, her değişiklikte `make test`
tarafından uygulanır. Strateji bir piramittir: tabanda birim
testleri, ortada entegrasyon, üstte E2E duman testleri.

## Test sayıları

| Katman | Araç |
|---|---|
| Arka uç birim + entegrasyon | pytest ^9 |
| Eklenti testleri (tüm eklentiler) | pytest ^9 |
| Frontend birim + entegrasyon | Vitest 4 |
| E2E duman | Playwright |
| Dexie modu sürüm kapısı | Playwright |

Sayılar her sürümde artar. Senkronu bozulan yinelenen sayılardan
kaçınmak için bu sayfa toplam YAZMAZ. Test sayıları ve kapsam için
tek kanonik ve her zaman güncel kaynak
`docs/audits/current-coverage.md` dosyasıdır. Eklentiler:
assessment, yapay zeka sağlayıcıları (anthropic / openai / gemini /
perplexity), session, tracking, tools, gamification, anki,
notebooklm, learning-repo, content-loader ve missions.

## Test güdümlü geliştirme: iş akışı

Bu bölümün altındaki her şey altyapıyı anlatır: hangi çalıştırıcı
çağrılır, nasıl mock yapılır, CI neyi nerede çalıştırır. Bu bölüm ise
çalışma sırasını anlatır. Bağlayıcı norm, deponun kural kataloğundadır
(`.claude/rules/tdd.md` ve `.claude/rules/coding-standards.md` içindeki
Tests bölümü); bu sayfa iş akışını açıklar ve gerçek bir döngünün
üzerinden geçer. İkisi ayrılırsa kural kataloğu geçerlidir.

Döngü Red-Green-Refactor'dur:

1. **RED** - istenen davranışı tanımlayan bir test yazın ve çalıştırın.
   Başarısız olmalıdır, hem de beklenen nedenle.
2. **GREEN** - testi geçiren en az kodu yazın. "İleride lazım olur" diye
   hiçbir şey eklemeyin.
3. **REFACTOR** - adları, tekrarları, biçimlendirmeyi temizleyin. Testler
   yeşil kalır ve onlara dokunulmaz.

### Zorunluluk ne zaman geçerlidir

Davranış içeren her değişiklikte: yeni bir kod yolu, bir koşul, bir
hesaplama, bir doğrulama, bir eşleme. En katı durum hata
düzeltmeleridir: önce başarısız olan bir testi olmayan düzeltme,
kanıtlanmış bir düzeltme değildir. Yeniden üretme testi düzeltmeden önce
yazılır ve sonrasında regresyon koruması olarak depoda kalır.

Saf yeniden adlandırmalarda, mevcut testlerin zaten kapsadığı mekanik
refactor'larda (kanıt, takımın yeşil kalmasıdır), biçimlendirmede,
mantık içermeyen yapılandırmada ve dokümantasyonda geçerli değildir.

### Bu depodan gerçek bir döngü

Örnek, sürüm yardımcısı `scripts/bump_roadmap_header.py` <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
ve test takımı `backend/tests/test_bump_roadmap_header.py`. Seçilme <!-- doc-ref-exempt: retired 2026-12-15, kept as a worked TDD example -->
nedeni, kırmızı durumunun açık olması ve alan bilgisi gerektirmemesidir:
test edilen modül henüz yoktu ve belirleyici hata durumu eksik bir
dosyadır.

Yardımcı ve test takımı 2026-12-15'te kaldırıldı; o tarihte `STATUS.md`
projenin durumunun tek yeri oldu ve yol haritasının tarihli başlıkları
kalktı. Aşağıdaki döngü olduğu gibi kaldı: aracın hâlâ var olmasına bağlı
olmayan adımları gösterir.

**Ne yapılacaktı**, iki cümleyle: `docs/ROADMAP.md` ve
`docs/backlog.md`, art arda beş sürüm boyunca eskimiş, tarihli bir
"Current state" metniyle başlar. Yardımcı, yayımlanan sürümü yeni girdi
olarak başa ekler (özeti sürüm notlarından alır), önceki girdiyi eski
girdiler zincirine indirir ve sürüm notu dosyası ya da başlık çapası
eksikse bunu açıkça reddetmelidir.

**Önce test.** Fixture, gerçek depo biçimini `tmp_path` içinde kurar
(kanonik sürümü taşıyan bir `backend/pyproject.toml`, iki başlık dosyası,
bir sürüm notu dosyası) ve testler iç işlevleri değil, CLI giriş
noktasını çalıştırır:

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

Yardımcının var olma nedeni olan hata durumu: sürüm notu dosyası eksiktir,
bu yüzden çalıştırma, başlıklara yarı doğru bir şey yazmak yerine
başarısız olmalıdır.

```python
def test_bump_fails_when_changelog_missing(fake_repo: Path) -> None:
    (fake_repo / "changelog" / "releases" / "v2.7.0.md").unlink()
    exit_code = bump_roadmap_header.main(["--repo-root", str(fake_repo), "--date", "2026-07-30"])
    assert exit_code == 1
```

Dosya toplam altı test içerir; diğer dördü kanonik sürümde idempotentliği,
eksik bir başlık çapasını, özet metninin çıkarılmasını ve `--dry-run`'ın
hiçbir şey yazmamasını kapsar. Resmin tamamı için dosyanın kendisini
okuyun.

**Kırmızı çalıştırma.** Uygulamanın tek satırı bile yokken:

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
ERROR tests/test_bump_roadmap_header.py - FileNotFoundError: [Errno 2] No suc...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
1 error in 0.09s
```

(Kesilen satır pytest'in kendi `-q` çıktısıdır, düzenlenmemiştir.)

**Bu neden en önemli adımdır.** Hiç kırmızı olmamış bir test, neyi
denetlediği hakkında hiçbir şey kanıtlamaz. Yanlış soruyu sorduğu için,
koda hiç ulaşmadığı için ya da fixture'ı boş olduğu için yeşil olabilir.
Bu depo bu dersin bedelini birden çok kez ödedi:

- Art arda beş "düzeltilmiş" yedekleme sürümü (#49, #57, #64, #115, #117)
  geçen birim testleriyle yayımlandı ve hiçbiri gerçek uygulamada
  çalışan bir dışa/içe aktarma gidiş-dönüşü üretmedi. Yeşil ve yanlış:
  testler, gerçek verinin hiç sormadığı bir soru sordu. Elle yapılan
  yedek gidiş-dönüş kapısının var olma nedeni bu geçmiştir
  (`.claude/rules/quality-checks.md` içinde BACKUP-AKZEPTANZTEST).
- İçerik erişilebilirliği denetimi (#1816 / #1818), yazarın `listSets`
  hakkındaki kendi varsayımını kodlayan elle yazılmış `{source, id}`
  fixture'larına karşı yeşildi. Gerçek `ContentSetEntry` biçimine karşı
  bu varsayım API modunda yanlıştı; modül ve testler birlikte yeşil ve
  birlikte yanlıştı. En yaygın tuzak budur: gerçek veri biçimini
  fixture'a kopyalamak yerine fixture'ı teste uydurmak.

Bir kırmızının niteliği üzerine not: yukarıdaki toplama hatası yalnızca
test edilen modül hiç var olmadığı için kabul edilebilir. Yepyeni bir
dosya için "içe aktarılamıyor" beklenen nedendir. Modül var olduğu andan
itibaren her test kendi nedeniyle başarısız olmalıdır: yukarıdaki eksik
sürüm notu testi bir içe aktarma hatasıyla değil, `exit_code == 1`
üzerinden kırmızıya döner. Bir içe aktarmadaki yazım hatası yüzünden
kırmızı olan bir test hiçbir şey kanıtlamamıştır.

**Onu yeşile çeviren kod**, ilk haliyle. Özü, çapaya bağlı bir değiştirme
ve giriş noktasında açıkça hata veren bir korumadır:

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

**Yeşil çalıştırma:**

```text
$ poetry run pytest tests/test_bump_roadmap_header.py -q
......                                                                   [100%]
6 passed in 0.16s
```

**Sonrasındaki temizlik.** Bu döngüde tamamen mekanikti: `ruff format`,
commit'ten önce yeni test dosyasını yeniden biçimlendirdi
("1 file reformatted"), mantık değişmedi ve takım yeşil kaldı. Gerçek bir
refactor gerektiğinde de (adlandırma, ayırma, tekrarları giderme) aynı
sözleşme geçerlidir: testlere dokunulmaz ve testler önce de sonra da
yeşildir.

### Döngüyü bu projede çalıştırma

```bash
cd backend && poetry run pytest tests/test_<yourfile>.py -q   # sıkı döngü
make test                                                     # commit öncesi tam kapı
```

Sıkı döngünün frontend karşılığı
`cd frontend && bunx vitest run src/path/to/file.test.tsx` komutudur.
Pre-commit kancaları test çalıştırmaz, bu yüzden `make test`
komutunu kendiniz çalıştırın: her değişiklikten sonra yeşil olmalıdır.

## Arka uç pytest

```bash
make test-backend      # tüm arka uç testleri
cd backend && poetry run pytest -k "test_session" -v
cd backend && poetry run pytest --pdb
```

Testler `backend/tests/` dizininde bulunur. `conftest.py`
içindeki fikstürler test başına taze bir bellek içi SQLite veritabanı,
`TestClient` ve sahte bir eklenti yöneticisi sağlar. Test izolasyonu
katıdır - herhangi bir `app.*` içe aktarımından önce
`ADAPTIVE_LEARNER_TEST=1` ayarlanır.

## Eklenti testleri

Her eklentinin kendi `tests/` dizini vardır:

```bash
make test-plugins              # tümü
make test-plugin-session       # yalnızca biri
cd plugins/adaptive-learner-plugin-session && poetry run pytest
```

Eklenti testleri FastAPI uygulamasını yüklemez - eklentinin
modüllerini izole olarak test eder. Hook tetiklemeyi test ederken
`pluggy.PluginManager`'ı sahte yapın.

## Frontend Vitest

```bash
make test-frontend                # Vitest'i frontend/ içinden çalıştırır
cd frontend && bunx vitest         # izleme modu
cd frontend && bunx vitest run src/storage/  # tek dizin
```

Vitest'i `frontend/` içinden (yapılandırması
`frontend/vite.config.ts` içindedir) ya da `make test-frontend` ile
çalıştırın. Depo kökünden yapılandırma bulunmaz, `node` ortamı kullanılır
ve DOM'a dokunan testler `ReferenceError: document is not defined` ile
başarısız olur.

Testler kaynakla birlikte yaşar: `Component.tsx` yanında
`Component.test.tsx`. Ortam happy-dom'dur; React 19 + RTL. i18n eşitlik
koruması (11 dil), tema token eşitlik koruması ve tasarım token'larının
"sabit kodlanmış renk yok" koruması aynı takımın içinde Vitest testleri
olarak çalışır.

## Sahte desenler

**AI sağlayıcıları**: `global.fetch`'i sahte yapın ve URL,
başlıklar, gövde üzerinde iddia edin:

```typescript
beforeEach(() => {
  global.fetch = vi.fn(async (input, init) => {
    calls.push({url, method, body});
    return new Response(JSON.stringify({content: [{type: "text", text: "hi"}]}), {status: 200});
  });
});
```

**fake-indexeddb**: her Dexie test dosyasının başında:

```typescript
import "fake-indexeddb/auto";

beforeEach(async () => {
  await _resetDbForTests();
  const {IDBFactory} = await import("fake-indexeddb");
  (globalThis as unknown as {indexedDB: IDBFactory}).indexedDB = new IDBFactory();
});
```

Her test taze bir bellek içi IndexedDB alır - sızıntı yok.

**api/client.ts sahte yapıları** (eski sayfalar):

```typescript
vi.mock("../api/client", async () => {
  const actual = await vi.importActual<typeof import("../api/client")>("../api/client");
  return {...actual, api: {...actual.api, users: {...actual.api.users, get: apiGetMock}}};
});
```

Sayfa `getStorage()`'ı içe aktarır, bu ApiStorage'a, o da `api.*`'a
devretir. Sahte yapı `api.*` katmanında keser ve depolama yığını
üzerinden hâlâ tetiklenir.

## Playwright E2E

```bash
cd e2e && npx playwright test
cd e2e && npx playwright test --ui   # etkileşimli
cd e2e && npx playwright test smoke/mobile-viewports.spec.ts
```

Duman testleri kritik kullanıcı yollarını kapsar:

- Açılış dil seçici + başlangıç formu
- Değerlendirme 12 soru + radar oluşturma
- Oturum başlatma + bitirme + puanlama
- Ayarlar dil + API anahtarı
- Müfredat oluşturma
- Mobil görünüm alanları (iPhone SE, iPhone 14, Pixel 7, iPad)

Testler yalnızca `data-testid` seçicileri kullanır - kırılgan CSS
seçicileri yok. Duman testleri `make test` yolunda değildir;
kendi portlarında kendi sunucularını başlatır ve çalışan bir
uygulama gerektirmez. Çalışan bir `make dev` etkilenmez.

`e2e/` ağacı, `e2e/smoke/` dışında üç spec ailesi daha içerir:

- `e2e/dexie/` - Dexie modu sürüm kapısı. Frontend'i
  `VITE_STORAGE_MODE=dexie` ile derler (GitHub Pages biçimi, arka uç yok)
  ve gezinmeyle ulaşılan her rotayı dolaşır; her hata bildirimi ya da
  sayfa çökmesi kapıyı başarısız kılar, takım için
  `e2e/.runtime-skip-budget.json` dosyasının izin verdiğinden fazla
  atlanan test de öyle (yüzeyine ulaşamayan bir spec çalışma zamanında
  atlanır). `make test-dexie-smoke` ile çalıştırın.
- `e2e/visual/` - görsel baseline regresyon spec'leri.
- `e2e/manual-automation/` - elle test planının Playwright
  otomasyonu.

## Kapsam

```bash
make test-coverage   # isteğe bağlı; yavaş + ısıl olarak ağır
```

Kapsam bir rapordur, merge kapısı değildir; bu yüzden PR'lerde
çalışmaz. `coverage.yml` workflow'u her gece (ve manuel tetiklemeyle)
çalışır; artefaktları indirin:

```bash
gh run download --name backend-coverage
gh run download --name frontend-coverage
```

Her eklentinin kendi artefaktı vardır: `<plugin-dir>-coverage`,
örneğin
`gh run download --name adaptive-learner-plugin-session-coverage`;
yeni bir eklenti workflow değiştirilmeden kapsanır.

`.claude/rules/quality-checks.md` başına hedefler:

- Servisler + iş mantığı: min %95
- API uç noktaları: min %90
- Mantıklı frontend bileşenleri: min %85
- Hook'lar + yardımcılar: min %95

Genel: proje genelinde %85-95.

## Ön teslim

```bash
cd backend && poetry run pre-commit install
```

Kancalar `.pre-commit-config.yaml` içinde listelenir, örneğin ruff
check (otomatik düzeltme) ve ruff format, boşluk, YAML, JSON ve
merge çakışması denetimleri, frontend ESLint, doküman denetimleri
(umlaut yerine geçen yazımlar için ratchet, doküman referansları) ve
`plugin-lock-paired-with-pyproject` (engelleyici): `pyproject.toml`
ya da `poetry.lock` dosyası etkilenen her eklenti için
`poetry check --lock` çalıştırır ve lock yazıldığından beri
bağımlılıklar değiştiyse başarısız olur; CI'daki pre-commit işinde
de tüm dosyalar üzerinde çalışır. Bu işte `eslint` kancası atlanır
(frontend test işi ESLint'i kurulu bağımlılıklarla çalıştırır).
Prettier bir kanca değildir: `bun run format:check` frontend test
işinde çalışır ve #3270'teki tek seferlik yeniden biçimlendirmeden
beri engeller.

## CI

CI iki katmana ayrılır: doğruluk kapıları her PR'de çalışır (merge
için geçmeleri zorunludur); pahalı ya da yalnızca uyarı veren
takımlar gece vardiyasında ve release zamanında çalışır.

`.github/workflows/ci.yml`, `develop` / `main` dallarına push'ta ve
her PR'de çalışır (Python 3.12):

1. Arka uç testleri (pytest)
2. Eklenti testleri (`make test-plugins`, arka uç venv'i üzerinden
   tümü)
3. Frontend: `tsc --noEmit`, ESLint (`--max-warnings 0`), döngüsel
   bağımlılık denetimi, Stylelint, Vitest, `vite build`,
   `bun audit --audit-level=high` (yüksek ve kritik bulgularda
   engeller). Yamalı sürümü olmayan ve yalnızca bir geliştirme
   bağımlılığına ulaşan bir uyarı, ID'siyle
   `frontend/audit-ignore.txt` içinde muaf tutulur: satır başına bir
   ID, üstünde nedeni ve girdinin ne zaman kalkacağını söyleyen bir
   yorum. `make check-security` aynı listeyi okur;
   `security-scan.yml` filtresiz kalır.
4. Tüm dosyalarda pre-commit kancaları
5. Arka uç ruff + mypy + pip-audit
6. Dokümantasyon sapma doğrulayıcısı (`verify_docs.py` +
   mkdocs-nav eşitlemesi)

**Test Impact Analysis (#615):** bir PR'de yalnızca etkilenen
testler çalışır - `vitest run --changed origin/<base>` ve
`pytest --testmon`. `develop` / `main` push'ları, gece koşuları ve
release koşuları her zaman TAM takımı çalıştırır. Tam takıma geri
dönüş otomatiktir (çözülemeyen base ref'i ya da testmon önbellek
kaçırması).
Bir PR'ın ilk koşusu da seçicidir: `testmon-seed` işinin `develop`'a her push'ta yazdığı testmon verilerini geri yükler (#3901).

Diğer PR kapıları kendi workflow'larında yaşar:

- `complexity-check.yml` - karmaşıklık ratchet kapısı
  (`make check-complexity-gate`, Python için radon + TS için ESLint
  complexity). Bir baseline ratchet'idir: yalnızca
  `.complexity-baseline` karşısında YENİ ya da gerileyen ihlallerde
  başarısız olur; böylece var olan borcun topluca temizlenmesini
  zorlamadan yeni karmaşıklığı engeller. Yalnızca uyarı veren tam
  karmaşıklık raporu gece çalışır. Aynı işte klasör boyutu koruması
  da çalışır (`.dirsize-baseline` karşısında
  `scripts/check-folder-size.sh`); yerelde `make check-folder-size`
  ile ya da `make ci` içinde.
- `cohesion-check.yml` - dosya boyutu koruması
  (`.filesize-whitelist` karşısında kapı) artı iki sınıf adı
  kapısı: ölü CSS sınıf adları (`check-dead-classnames.py`,
  `.dead-classnames-baseline` karşısında) ve **stillenmemiş
  className kapısı** (`--unstyled`, `.unstyled-classnames-baseline`
  karşısında bir ratchet) - tüm token'ları ölü olan bir `className`
  PR'ı engeller.
- `visual-baseline-gate.yml` - görsel açıdan kritik yolları (ders
  bileşenleri, alıştırma renderer'ları, tema/CSS dosyaları)
  değiştiren bir PR, etkilenen baseline ekran görüntülerini aynı
  PR'de getirmek zorundadır; kanıtlanabilir şekilde etkisiz
  değişiklikler için kaçış etiketi `visual-baselines-unaffected`.
- `testid-reference-gate.yml` - bir PR, bir E2E spec'inin statik
  olarak referans verdiği bir `data-testid`'yi (kullanıcıya çok
  görünür bir yüzeyde) spec'e dokunmadan kaldırır ya da yeniden
  adlandırırsa kapı başarısız olur (`make check-testid-refs`);
  kaçış etiketi `testid-refs-unaffected`.

**Gece vardiyası / release (PR'lerde değil):**

- `docker-build-smoke.yml` - üretim compose imajlarının yalnızca
  build içeren duman testi (launcher / install.sh yolu), `release/**`
  üzerinde, haftalık ve manuel tetiklemeyle; PR'lerde değil (#4048);
  yerelde `make docker-build-smoke`.
- `dexie-smoke.yml` - Dexie modu E2E kapısı: günlük, `release/**`
  üzerinde, manuel tetiklemeyle ve `make release-test` içinde; PR'lerde
  değil (#4048). Ölçtüğü şeye dokunan bir değişiklik, merge'den önce
  kendi dalında tetiklenen bir koşu alır (`gh workflow run
  dexie-smoke.yml --ref <branch>`); `scripts/dexie_smoke_affected.py
  --base origin/develop` değişikliği ilgilendirip ilgilendirmediğini
  söyler. Yerelde `make test-dexie-smoke`.
- `backup-e2e.yml` - yalnızca manuel tetiklemeyle (#4048); her
  `e2e/dexie/backup-*.spec.ts` dosyasını çalıştırır, tüm yedekleme
  tabloları üzerinden gidiş-dönüş dahil. Aynı spec'ler gece ve release
  Dexie duman testinde de çalışır. Bir yedekleme yoluna dokunan
  değişiklikte PR'nin dalında tetikleyin (`gh workflow run
  backup-e2e.yml --ref <branch>`).
- `coverage.yml` - kapsam raporu (günlük + manuel tetikleme)
- `security-scan.yml` - pip-audit / bun audit / bandit (haftalık +
  `release/**` üzerinde + manuel tetikleme; yalnızca uyarı)
- `content-stats.yml` - taze bir içerik checkout'una karşı içerik
  istatistikleri sapması (günlük + manuel tetikleme)
- `mutation-frontend.yml` - Stryker mutasyon testleri (gecelik,
  `ENABLE_NIGHTLY_MUTATION` repo değişkeninin arkasında + manuel
  tetikleme; her çalıştırma, iş zaman sınırına sığmak için
  dosyaların bir dilimini mutasyona uğratır); arka uç mutasyon
  testleri mutmut kullanır
- `webkit-gate.yml` - gerçek WebKit motoruyla çalışan yerleşim
  kapısı (Chromium kapılarının yapısal olarak göremediği
  iOS/Safari hata sınıfları), günlük olarak `ENABLE_NIGHTLY_WEBKIT`
  repo değişkeninin arkasında, `release/**` üzerinde ve manuel
  tetiklemede her zaman
- `visual-regression.yml` - görsel baseline matrisi (günlük +
  manuel tetikleme; `update_baselines=true`, baseline'ları CI'da
  yeniden render eder ve artefakt olarak yükler)
- `visual-baseline-sync.yml` - servis workflow'u: baseline'ları
  CI'da render eder ve PR dalına bir commit olarak push'lar
  (`refresh-visual-baselines` etiketi ya da PR numarasıyla manuel
  tetikleme) - merge öncesi görsel inceleme zorunlu kalır
- `smoke-nightly.yml` - mobil viewport duman testinin gece koşusu;
  bulgular tek bir takip issue'suna gider
- `unused-catalog-keys.yml` - hazırlık penceresinden daha eski,
  tüketicisi olmayan katalog anahtarlarının gece raporu (`AGE_DAYS`,
  `frontend/src/i18n/unused-catalog-keys.ts` içinde), tek bir takip
  issue'sunda; içindeki her anahtar bir adaydır ve silinmeden önce
  tek tek kontrol edilir
- `unknown-reads.yml` - bir backend testinin açtığı, ancak onları
  değiştiren bir pull request'in o testi çalıştırmayacağı depo
  dosyalarının gece raporu (`scripts/report_unknown_reads.py`), tek bir
  takip issue'sunda

`.github/workflows/release-gate.yml`, etiket push'larında çalışır:
sürüm pinlerinin sürüm taşıyan tüm dosyalarda eşitlendiğini (sapma
yok), eklenti kilit dosyalarının eşleştiğini ve yeniden üretilen
artefaktların güncel olduğunu doğrular.

## Elle test planı

Otomasyonun kapsayamadıkları (yerleşim, okunabilirlik, dokunma
etkileşimi, tema kontrastı), her büyük sürümden önce elle işlenen bir
kontrol listesiyle denetlenir:
[MANUAL-TESTPLAN.md](https://github.com/astrapi69/adaptive-learner/blob/main/docs/reference/MANUAL-TESTPLAN.md).
