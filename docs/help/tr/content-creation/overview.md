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
- **Uzantı-yazma yardımcısı**, on iki uzantı alıştırma türünün onunu
  oluşturur (kategorilere ayırma, hata düzeltme, okuduğunu anlama,
  puanlı sınav, dikte, görsel açıklaması, konuş & kaydet, sıralama,
  Parsons, hotspot). Okuduğunu anlama için yapay zeka bir metin
  önerebilir: **Yapay zekâ ile bir metin öner**.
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

İçerik Tarayıcısı'nda ve Pano'da giriş noktaları bulunur.

#### Kelime bankalı boşluk doldurma oluşturma {#word-bank-exercise}

**Kelime bankası** olan bir boşluk doldurmada öğrenciler kelimeleri
yazmaz, hazır kelimeleri cümledeki boşluklara yerleştirir
([alıştırma derste böyle görünür](../user-guide/lessons.md#word-bank)).
Cümle kalıplarına uygundur, örneğin hâl eki ve fiil çekimi. Adımlar şu
örneği oluşturur:

| Bölüm | Örnek |
|---|---|
| Cümle | `Biz cumartesi günü ___ birlikte ___.` |
| Doğru yanıtlar | Boşluk 1 `sinemaya`, Boşluk 2 `gidiyoruz` |
| Yanlış yanıtlar | `sinemada`, `gidiyor` |

1. **Derse başla:** **İçerik > Oluştur** sayfasını aç. 1. adımda bir
   başlık gir, 2. adımda en az 4 kelime kartı ekle ve her seferinde
   **İleri** ile devam et.
2. **Alıştırmayı ekle:** 3. adımda önce **Alıştırma ekle**, sonra
   **Boşluk doldurma** düğmesine dokun.
3. **Yönerge ve cümle:** **Soru / yönerge** alanına ne yapılacağını yaz,
   örneğin `Uygun kelimeleri yerleştir.` **Cümle** alanına cümlenin
   tamamını yaz. Kelimenin eksik olacağı yere üç alt çizgi koy:
   `Biz cumartesi günü ___ birlikte ___.`
4. **Doğru yanıtlar:** Her boşluk için ayrı bir alan görünür. **Boşluk 1**
   alanına `sinemaya` yaz ve **Ekle** düğmesine dokun, sonra **Boşluk 2**
   alanına `gidiyoruz` yaz ve yeniden **Ekle** düğmesine dokun.
5. **Kelime bankasını seç:** **Nasıl yanıtlanır?** altında **Kelime
   bankası** seçeneğine dokun.
6. **Yanlış yanıtlar:** Bunun altına uymayan kelimeleri ekle: `sinemada`
   ve `gidiyor`.
7. **Dene ve kaydet:** Alıştırmayı **Önizleme** içinde hemen
   çözebilirsin. Ardından **Kaydet** ve **İleri** düğmesine dokun. Son
   adımda dersin tamamını kaydedersin; **Dersi oynat** dersi hemen
   başlatır.

Bilmekte fayda var:

- **Kelime bankasında ne var:** her boşluğun ilk doğru yanıtı ve tüm
  yanlış yanıtlar, karışık sırayla. İki boşluğun ilk yanıtı aynıysa o
  kelime iki kez görünür.
- **Yanlış yanıtlar isteğe bağlıdır.** Onlar olmadan geriye yalnızca
  kelimelerin sırasını bulmak kalır ve alıştırma kolaylaşır.
- **Bir kelime aynı anda ikisi olamaz.** Yanlış bir yanıt bir boşlukta
  doğru olarak da girilmişse düzenleyici bunu bildirir ve **Kaydet** devre
  dışı kalır.
- **Yer değiştirebilen iki kelime:** `Ben ___ ve ___ severim.` cümlesinde
  her iki boşluğa da iki kelimeyi gir, ama her seferinde farklı olanı ilk
  sıraya yaz: 1. boşluğa `elma`, sonra `armut`; 2. boşluğa `armut`, sonra
  `elma`. Böylece ikisi de kelime bankasında olur ve iki sıra da doğru
  sayılır.
- **Var olan bir boşluk doldurmayı değiştirme:** Onu 3. adımda kalemle
  (**Alıştırmayı düzenle**) aç ve **Kelime bankası** seçeneğini seç.
  Otomatik oluşturulanlar önce **Yazarak** ile başlar.

Dersleri dosya olarak yazıyorsan kelime bankası orada
`cloze_mode: "tiles"` olur, bkz.
[Ders içeriği oluşturma (Geliştirici)](../developer/authoring-content.md).

#### Bir tablo içe aktarma {#import-table}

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

#### Bir Anki destesi içe aktarma {#import-anki}

Zaten Anki ile çalışıyorsan bir desteni yanında getirebilirsin:
**İçerik > İçe aktar > Anki destesi içe aktar**, bir deste paketini
(`.apkg`) doğrudan **Derslerim** altında hazır derslere dönüştürür,
yapay zeka anahtarı gerekmez.

- Anki'de desteyi **“Eski Anki sürümlerini destekle”** seçeneği açıkken
  `.apkg` dosyası olarak dışa aktar; kartlarda görsel varsa medyayı da
  dahil et. Anki'nin güncel paket biçimi henüz okunamıyor; pencere bunu
  söyler ve bu seçeneğin adını verir.
- **Ön yüz ve arka yüz**, her not türünün ilk kartının gösterdiği
  alanlardır. Diğer alanlar örnek cümle ya da notlar olur.
- **Boşluklu notlardan** (`{{c1::Madrid}}`) her boşluk için bir kart
  oluşur; bu kartlar boşluk doldurma alıştırmalı ayrı derslere girer.
- **Görseller** (JPEG, PNG, WebP) kart görseli olur. **Ses** alınmaz.
- Ön yüzü aynı olan notlar, tüm çevirileri kabul eden **tek bir kart**
  olur. Bir yüzü boş ya da metni çok uzun olan notlar ile boşluğu
  sorulamayan boşluklu notlar (örneğin görsel kapatma notları) dışarıda
  bırakılır; pencere kaç tane olduğunu söyler.
- Bir deste için en az 4 kart gerekir; dosya en fazla 50 MB olabilir.
  Uzun desteler, en fazla 10 kartlık birkaç derse bölünür.
- Set, Derslerim'de **Anki'den** işaretini taşır ve toplulukla
  paylaşılamaz: bir deste çoğu zaman başkasının emeğidir.

#### Metinden bilgi dersi (kitap modu) {#book-mode}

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

## Sözcük rolleri: daha iyi boşluk doldurma alıştırmaları

Bir kartı düzenlerken ön yüzdeki tek tek sözcükleri dilbilgisel
rolleriyle işaretleyebilirsin: Tanımlık, Ad, Fiil, Sıfat, İlgeç,
Cinsiyet işareti ya da Zaman işareti.

Yararı alıştırmalarda görünür. İşaretler olmadan bir boşluk doldurma,
boşluğunu konuma göre seçer; işaretlerle, rolü hataya uyan bir sözcüğü
seçer ve yanlış seçenekleri de aynı rolden alır. Rastgele bir boşluk,
gerçekten yanlış gideni çalıştıran bir boşluğa dönüşür.

İki kural geçerlidir:

- Sözcük ön yüzde **tam olarak** öyle geçmelidir, büyük/küçük harf
  dahil. Yoksa alıştırma onu sonradan bulamaz ve işaretin bir etkisi
  olmaz; bu yüzden düzenleyici böyle bir girişi kabul etmez.
- Bir kart en fazla on rol taşır.

**Rol öner** listeyi senin için doldurur, ama yalnızca tanımlık ve
ilgeçlerle. Bu sözcük türleri sayılabilir olduğundan, bir eşleşme tahmin
değil, listeye bakmaktır. Adlar, fiiller ve sıfatlar bilerek önerilmez:
yanlış atanmış bir rol hiç olmamasından kötü olurdu, çünkü alıştırma
yanlış seçeneklerini o zaman yanlış sözcük türünden alırdı. Onları
kendin eklersin; her öneri değiştirilebilir ya da kaldırılabilir.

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

- [Ders içe aktarma](importing.md) - örneklerle her içe aktarma yolu:
  yapay zeka dersi, kelime tablosu, birinden alınan ders
- [Yapay zeka ile ders oluşturma](ai-authoring.md) - herkese açık bağlantılar ve bir sohbet yapay zekasını yönlendirmek için istem
- [Ders içeriği oluşturma (Geliştirici)](../developer/authoring-content.md) - şema ayrıntıları, asset'ler, kod/formül kartları
- [Kitap önerileri](books.md) - `books.yaml` bakımı
- [Birden Çok İçerik Repository'si](../features/content-repos.md) - kendi repoyu bağla
