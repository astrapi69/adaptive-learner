# İlk adımlar

Adaptive Learner, araştırmaya dayalı altı-yöntemli bir modele
dayanan bir öğrenme arkadaşıdır. Hangi yöntemlerin sana uyduğunu
bulan kısa bir test yaparsın, ardından yapay zeka destekli öğrenme
oturumlarını yedi-adımlı bir döngüden geçirirsin. Uygulama seninle
birlikte öğrenir ve nasıl öğrettiğini uyarlar.

## Şimdi dene

Adaptive Learner'ı tanımanın en hızlı yolu, herkese açık çevrimiçi
sürümdür:

[**Uygulamayı aç**](https://astrapi69.github.io/adaptive-learner/){ .md-button .md-button--primary }

Bu, **Yerel modda** çalışır: Tarayıcında başka şeylerin yanı sıra
öğrenme ilerlemen, istatistiklerin, ayarların ve API anahtarların
saklanır. Başkaları bunların bölümlerini yalnızca bir özellik
onlara ihtiyaç duyduğunda alır; örneğin GitHub, uygulama
başlangıçta kendiliğinden yeni içerik olup olmadığını sorduğunda.
Yapay zeka çağrıları da bir örnektir: Doğrudan tarayıcından,
kendi API anahtarınla ve işletmecinin bir sunucusuna uğramadan,
Anthropic, OpenAI ya da Google Gemini gibi yapay zeka sağlayıcına
gider. Bu sırada hangi verilerin kime gittiğini, IP adresin
dahil, [Gizlilik politikası](../legal/privacy.md) açıklar.

## Progressive Web App olarak kurma

Adaptive Learner kurulabilir; nasıl kurduğun platformuna bağlıdır:

- **Android ve masaüstü (Chrome / Edge):** tarayıcı kurulum istemini
  tetikler; uygulama bunu göze batmayan, kapatılabilir bir **"Ana
  ekrana ekle"** bandına dönüştürür (kapatırsan 7 gün sonra yeniden önerilir).
  Ayrıca istediğin zaman **Ayarlar > Genel > Uygulamayı yükle**
  üzerinden kurabilirsin.
- **iPhone / iPad (Safari):** iOS'ta otomatik kurulum istemi yoktur; bu
  yüzden Adaptive Learner onun yerine küçük bir **"Ana Ekrana Ekle"**
  ipucu gösterir: **Paylaş** düğmesine, ardından **"Ana Ekrana Ekle"**
  seçeneğine dokun. İpucu yalnızca iOS Safari'de ve yalnızca uygulama
  henüz kurulu değilken görünür - kurulduktan sonra bir daha çıkmaz.

Her iki durumda da Adaptive Learner, telefonunda ya da masaüstünde
tarayıcı sekmesi olmadan başlatılabilen **bağımsız bir uygulamaya**
dönüşür. (Zaten kurulu uygulama olarak çalışıyorsa kurulum ipuçlarının
hiçbiri görünmez.)

Uygulama, Pano ve geçmiş oturumlar için çevrimdışı çalışır. Yeni
yapay zeka oturumları internet gerektirir, çünkü yapay zeka sağlayıcı
tarayıcının dışında bulunur.

## İhtiyacın olanlar

- **Modern bir tarayıcı** (Chrome 100+, Firefox 100+, Safari 17+,
  Edge 100+). Uygulama IndexedDB, Service Worker ve modern JavaScript
  kullanır.
- **İsteğe bağlı: bir yapay zeka API anahtarı.** Dersler onsuz çalışır.
  Anahtara yalnızca eğitmen oturumu gibi yapay zeka özellikleri için
  ihtiyacın var: tarayıcı sürümünde Anthropic, OpenAI ya da Google
  Gemini; masaüstü uygulaması ayrıca Perplexity sunar. Anahtar
  ayarlaması için [Ayarlar](settings.md)'a bak.

## İlk beş dakika

1. **Uygulamayı aç** ve dili seç. 11 arayüz dilinin tümü tam
   çevrilidir (DE, EL, EN, ES, FR, HI, ID, JA, KO, PT, TR).
2. **Onboarding: yalnızca ad + konu.** Hızlı başlangıç yalnızca bu iki
   alanı ister, geri kalan her şey varsayılanları alır. Sonrasında
   "Hemen başla"yı seçebilir ya da isteğe bağlı olarak profilini
   yardımcıda daha ayrıntılı kurabilirsin. [Onboarding](onboarding.md)'a
   bak.
3. **İlk dersi başlat** - yapay zeka anahtarı olmadan en hızlı yol:
   `/content` altındaki
   [İçerik Tarayıcısı](../features/content-browser.md)'nı aç, bir ders
   seti seç ve bir ders başlat. Kısa teori okur ve alıştırmalar
   yaparsın; sonunda sonucunu yıldızlarla görürsün.
   [Dersler ve tekrarlar](lessons.md)'a bak. **İpucu:** başlamak için
   en iyi yer, uygulamayla gelen **"Adaptive Learner - App-Tutorial"**
   setidir; uygulamayı sana doğrudan dersler olarak öğretir.
   [Uygulama eğitimi](app-tutorial.md) sayfasına bak.
4. **İsteğe bağlı: yapay zeka oturumları.** Bunun yerine yönlendirilmiş
   altı-yöntemli öğrenme sohbetini istiyorsan, bir **API anahtarı**
   kaydet (Ayarlar ya da
   `~/.config/adaptive_learner/secrets.yaml`), isteğe bağlı
   [öğrenme türü testini](assessment.md) yap ve bir
   [öğrenme oturumu](learning-session.md) başlat.
5. **Sonucunu yedekle.** Sonucu Markdown olarak kopyalamak ya da dosya
   olarak kaydetmek için ders özetinde **Ayrıntılı değerlendirme**'yi
   aç; **Ayarlar > Veri** altında ise bir
   [yedek](../features/backup.md) oluştur.

## Kendi yapay zeka anahtarını getir

Adaptive Learner **kendi anahtarını getir (BYOK)** ilkesiyle çalışır.
Anahtar ayarlanmamışsa Pano, **"Yapay zeka yardımını etkinleştir
(isteğe bağlı)"** kartını gösterir; karttaki **"Şimdi bağlan"** düğmesi
yapay zeka ayarlarına götürür. Yapay zeka destekli özellikleri (eğitmen
oturumu, sohbet analizi, alıştırma üretimi) açmak için Claude, OpenAI
ya da Gemini için bir anahtar ekle.
Anahtarların cihazında **yerel olarak** saklanır.

## Nasıl devam edilir

- [Uygulama eğitimi](app-tutorial.md) - uygulamayı uygulamanın içinde öğren (yapay zeka anahtarı gerekmez)
- [Dersler ve tekrarlar](lessons.md) - ders akışı ayrıntılı olarak
- [İçerik Tarayıcısı](../features/content-browser.md) - ders bulma ve filtreleme
- [Birden Çok İçerik Repository'si](../features/content-repos.md) - kendi içerik kaynaklarını bağla
- [Yedekleme ve geri yükleme](../features/backup.md)
- [Panonu anlama](dashboard.md) - ilerleme, seri, XP, rozetler
- [SSS - sık sorulan sorular](faq.md)
- [Uygulamanın ardındaki pedagojik fikir](../concept/philosophy.md)
