# Ders oluşturma - Genel bakış

Adaptive Learner içerikle yaşar. Kendi derslerini oluşturabilir -
doğrudan uygulamada ya da İçerik repo formatında bir dosya olarak -
ve bunları toplulukla paylaşabilirsin. Bu sayfa genel bakışı verir;
ayrıntılı format bilgileri bağlantılı kaynaklarda bulunur.

---

## Ders oluşturmanın iki yolu

### 1. Uygulamada: Ders Oluşturucu

`/create-lesson` altındaki **Ders Oluşturucu**, 4 adımlı bir
yardımcıdır (Üst veriler → Kart Düzenleyici → Alıştırma Düzenleyici →
Kaydet/Paylaş) ve **bir yapay zeka anahtarına ihtiyaç duymaz**:

- Kartları sürükle-bırak ile sırala ya da **CSV'den içe aktar**;
  kartlar **yüklenmiş bir resim** taşıyabilir.
- Üst veriler adımında **bilgi alanı** seçilebilir (örn. dil,
  programlama, psikoloji, köpek eğitimi, trafik bilgisi).
- Alıştırmaları kartlardan **otomatik üret** ya da 3. adımda
  **tamamen kendin düzenle**: tüm çekirdek alıştırma türleri
  oluşturulabilir, değiştirilebilir ve elle eklenebilir - belirgin
  bir **tekli/çoklu seçim** anahtarına sahip yerleşik **çoktan
  seçmeli (Multiple Choice)** dahil.
- Bir alıştırmayı düzenlerken yanında bir **Önizleme** durur:
  alıştırma, öğrencilerin gördüğü gibi görünür ve onu deneyebilirsin.
  Telefon gibi dar ekranlarda **Düzenleyici** ve **Önizleme** ile
  ikisi arasında geçiş yaparsın. Önizleme hiçbir şey kaydetmez ve XP
  kazandırmaz.
- **Dikte** (sesli dikte) doğrudan alıştırma türü seçicisinde yer
  alır; ses klibini dosya olarak yükle (derse gömülür) ya da bir
  asset yolu gir. Ders bu sırada otomatik olarak uzantıya bağımlı
  olarak işaretlenir.
- **Uzantı-yazma yardımcısı**, beş uzantı alıştırma türünün tümünü
  yapay zeka desteğiyle oluşturur (kategorilere ayırma, hata
  düzeltme, okuduğunu anlama, puanlı sınav, dikte).
- **Şablonlar** (Boş / Kelime / Gramer / Konuşma) ve **taslak
  otomatik kaydetme**.
- Kaydetmeden önce gerçek ders görüntüleyicide **önizleme**.
- **Yerel olarak kaydet** ya da **Kaydet ve paylaş**. Yerel kaydetme
  yalnızca geçerli bir ders ister (başlık, geçerli dil çifti, yeni bir
  kart dersinde en az 4 kart, geçerli yapı); tek bir alıştırma yeter
  ve ders hemen oynanabilir. Kaydet ve paylaş, kaydeder ve paylaşma
  yardımcısını açar. Bunun için ders ayrıca içerik motorunun alt
  sınırlarını karşılamalıdır; örneğin yeterli sayıda alıştırma ve
  alıştırma türü, her alıştırmada yeterli yanıt ya da çift. **"İncele
  ve kaydet"** adımı bunları güncel sayılarıyla **"Paylaşmak için
  gerekli"** altında listeler.

İçerik Tarayıcısı'nda ve Dashboard'da giriş noktaları bulunur.

#### Bir tablo içe aktarma

Kelimelerin zaten Excel, LibreOffice veya Google Sheets'te duruyorsa
yardımcıya ihtiyacın yok: **İçerik > İçe aktar > Tablo içe aktar**,
yapıştırılan bir tabloyu ya da bir CSV/TSV dosyasını doğrudan
**Derslerim** altında hazır derslere dönüştürür, yapay zeka anahtarı
gerekmez.

- Her satır bir kart. Sütunlar istediğin sırada olabilir: **Ön yüz, Arka
  yüz, Örnek cümle, Görsel, Notlar**. İlk satırda bu adlar varsa
  uygulama sütunları kendisi eşler; her eşlemeyi değiştirebilirsin.
- Öğrenilen kelime cümlede geçiyorsa **örnek cümlelerden** boşluk
  doldurma ve kelime sıralama alıştırmaları, **görsellerden** ise görsel
  seçme alıştırmaları oluşur.
- Görsel sütunu **dosya adlarını** içerir (`ev.png`). Görsel dosyalarını
  aynı pencerede seçersin; web adresleri yüklenmez.
- Ön yüzü aynı olan satırlar, tüm çevirileri kabul eden **tek bir kart**
  olur.
- Bir tablo için en az 4 kart gerekir. Uzun tablolar, en fazla 10
  kartlık birkaç derse bölünür.

#### Metinden bilgi dersi (kitap modu)

Beşinci şablon kartı **"Metinden bilgi dersi"**, özel bir 3 adımlı
akış başlatır (Üst veriler → Kitap metni → İnceleme): ders kitabının
bir kısmını (örn. bir bölümünü) yapıştır - yapay zeka onu **kendi
sözcükleriyle** teori adımları olarak yeniden yazar (asla kopya
olarak değil) ve teori adımlarına geri bağlanan uygun alıştırmalar
üretir. İsteğe bağlı olarak kitap bilgileri (başlık, yazar, URL,
ISBN/ASIN) eklenebilir; bunlar dersi daha sonra düzenlediğinde
korunur.

Metin yapıştırmak yerine bir **kitap dosyası da yükleyebilirsin**
(EPUB, DOCX, TXT veya Markdown, en fazla 20 MiB). Dosya tamamen
**tarayıcıda** ayrıştırılır - hiçbir şey bir sunucuya yüklenmez -
ve algılanan bölümler bir **onay kutusu listesi** olarak görünür.
Ön ya da son kısımlara benzeyen bölümler (önsöz, sözlük, dizin …)
sezgisel bir kuralla **varsayılan olarak işaretlenmemiştir**, ama
görünür ve seçilebilir kalır:

- **Tek kısım seçili** - metin alanına aktarılır (önizlemeyle; dolu
  bir alan önce sorar).
- **Birden çok kısım seçili** - **toplu üretim**, **kısım başına bir
  ders** oluşturur ve bunları birlikte çok dersli bir set olarak
  kaydeder.

Çok dersli bir seti **düzenlerken** bir **ders seçici**, hangi dersi
açmak istediğini sorar; kitap metni dersleri doğrudan Alıştırma
Düzenleyici'yi açar.

Kart tabanlı yoldan farklı olarak bu mod, **yapılandırılmış bir
yapay zeka anahtarı** gerektirir. Yalnızca haklarına sahip olduğun
ya da kişisel kullanım için tasarlanmış metinleri yapıştır.

### 2. Dosya olarak: İçerik repo formatı

Bir ders, bir **İçerik Setindeki** bir JSON dosyasıdır. Setler
herkese açık GitHub repolarında bulunur ve sabit bir dizin ağacını
izler (`sets/{kaynak-dil}/{hedef-dil-seviye}/`). Belirleyici
kılavuzlar İçerik Repository'sinde bulunur:

- **İlk adımlar:**
  [`docs/GETTING-STARTED.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/GETTING-STARTED.md)
- **Ders formatı:**
  [`docs/LESSON-FORMAT.md`](https://github.com/astrapi69/adaptive-learner-content/blob/main/docs/LESSON-FORMAT.md)

Bakıp kopyalamak için hazır bir **Starter Kit**
[`astrapi69/adaptive-learner-content-test`](https://github.com/astrapi69/adaptive-learner-content-test).

---

## Pull Request ile paylaşma

Ders paylaşmak gerçek bir **Pull Request** üretir (Fork → Commit →
PR). Uygulama doğru yolu ve numaralandırılmış bir dosya adını
otomatik önerir ve yinelenenleri/varyantları tanır. İçerik reposunun
**doğrulama hattı**, gönderilen her dersi her PR'da denetler (şema,
dil çifti, kalite alt sınırları), böylece kataloğa yalnızca temiz
içerikler girer. İsteğe bağlı olarak yapay zeka destekli bir içerik
denetimi vardır; bu hiçbir zaman paylaşmayı engellemez.

---

## İlgili sayfalar

- [Yapay zeka ile ders oluşturma](ai-authoring.md) - herkese açık bağlantılar ve bir sohbet yapay zekasını yönlendirmek için istem
- [Ders içeriği oluşturma (Geliştirici)](../developer/authoring-content.md) - şema ayrıntıları, asset'ler, kod/formül kartları
- [Kitap önerileri](books.md) - `books.yaml` bakımı
- [Birden Çok İçerik Repository'si](../features/content-repos.md) - kendi repoyu bağla
