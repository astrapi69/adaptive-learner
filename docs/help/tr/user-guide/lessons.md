# İçerik dersleri ve tekrarlar

Bir **içerik dersi**, herkese açık bir ders setinden indirilen küçük,
elle hazırlanmış bir öğrenme birimidir (genellikle 5-10 dakika).
Yapay zeka sohbet oturumunda değil, kendi görüntüleyicisinde çalışır.
Dersten sonra uygulama, hangi kelimeleri, çiftleri ya da kalıpları
yanlış yanıtladığını tam olarak hatırlar ve bunları daha sonra hedefli
bir tekrar oturumu için planlar.

Dersler, bir yapay zeka API anahtarına ihtiyaç duymayan **alternatif
bir öğrenme yoludur** - uygulamayı denemek ya da küratörlü materyalin
serbest sohbetten daha iyi işlediği içerikler için idealdir.

---

## Dersler nereden gelir

Dersler **içerik setlerinde** bulunur - herkese açık GitHub
repolarında yayınlanmış küçük paketler. `/content` altındaki
**Set Tarayıcısı**, mevcut her seti listeler; indirmek için birine
tıkla. Set yerel olarak önbelleğe alınır (arka uçla çalışırken dosya
sisteminde, yalnızca tarayıcı modunda IndexedDB'de), böylece ilk
indirmeden sonra çevrimdışı öğrenebilirsin.

Bir kaynak indirdiğin bir seti artık sunmazsa set, ilerlemenle
birlikte içeriğinde kalır ve onunla öğrenmeye devam edebilirsin;
uygulama bunu sana bir kez bildirir. Yalnızca yanıt veren bir kaynak
sayılır: Bir kaynak çevrimdışıyken ya da ulaşılamazken hiçbir şey
değişmez. Yedek, böyle bir seti tam olarak saklar, çünkü artık
yeniden indirilemez.

Bir setin yeni sürümünü indirdiğinde, yazar zaten öğrenmekte olduğun
alıştırmaları değiştirmiş olabilir. Bu sana ilerleme kaybettirecekse
uygulama önce sorar: kaç tekrar kartının ve kayıtlı dersin artık
eşleşmediğini söyler. **Hâlâ eşleşen ilerlemeyi koru**, güvenle
eşleştirilebilen ilerlemeyi korur, **Mevcut sürümü koru** her şeyi
olduğu gibi bırakır ve **Yine de güncelle** yeni sürümü indirir.
Otomatik güncellemeler böyle bir seti, sen setin **Güncelle** düğmesiyle
onaylayana kadar bekletir.

Uygulamayla gelen kitaplık birden çok içerik dili ve alanda büyümeye
devam eder; güncel içeriği Set Tarayıcısı gösterir. Her sürüm yenilerini
ekler - güncel katalog için
[Set reposuna](https://github.com/astrapi69/adaptive-learner-content)
bak.

---

## Ders modları

Tek bir dersi - ya da bütün bir seti - farklı **modlarda**
oynayabilirsin. Bir derste seçtiğin mod o ders için geçerlidir;
varsayılan modunu ayarlarda belirlersin (aşağıya bak). Mod denemeyle
birlikte kaydedilir; böylece ilerleme ve istatistikler nasıl
çalıştığını bilir:

- **Alıştırma** - rahat varsayılan. Tüm öğrenme yardımları açık kalır:
  ipuçları, teori özeti, otomatik okuma ve çözümü gösterme.
- **Sınav** - gerçekçi koşullarda hatırlama. İpuçları, teori özeti,
  otomatik okuma ve çözümü gösterme gizlidir; geri bildirim sona
  bırakılır. Orada, ayarlanabilir bir **geçme eşiğine** göre **geçti /
  kaldı kararı** ve geçsen de geçmesen de alıştırma modundakinden
  **%50 daha fazla XP** içeren ayrı bir **sonuç görünümü** alırsın. Set kendi değerlendirme kurallarını
  getiriyorsa sınav, senin geçme eşiğin yerine onları kullanır: setin
  eşiğine göre geçti/kaldı, bir not ya da önerilen bir eşikle birlikte
  bir yüzde. Sonuç görünümü o zaman setin kurallarının uygulandığını
  söyler. İlk cevaptan önce bir bildirim, bir cevabın doğru olup
  olmadığını ancak sonda göreceğini ve geri dönemeyeceğini hatırlatır.
- **Süreli** - alıştırma başına bir geri sayım. Zorluk seçilebilir:
  **Rahat** (2× süre), **Normal** ya da **Hızlı** (0,7× süre). Süre
  bitince cevap kilitlenir; sonunda süre istatistikleri alırsın
  (zamanında cevaplanan, ortalama / en hızlı / en yavaş).
- **Hataları çalış** - yalnızca daha önce yanlış yaptığın alıştırmaları
  yeniden oynatır. Girişi koşula bağlıdır ve çalışılacak hataların
  olduğunda görünür.
- **Ters** - alıştırmanın yönünü çevirir (örn. tanımak yerine üretmek).
  Ters çevrilemeyen alıştırma türleri özgün biçimleriyle gösterilir.
- **Karışık** - sırayı iç içe geçirir ve karıştırır; böylece yalnızca
  alışkanlığa güvenemezsin.
- **Sonsuz** - ucu açık bir çalışma için sürekli yeni alıştırma sunar.

**Ayarlar > Öğrenme > Ders modu** altında **varsayılan modu**
(Alıştırma, Sınav ya da Süreli), sınavın geçme eşiğini ve süreli modun
zorluğunu belirlersin.

---

## Ders akışı

Bir set aç, bir ders seç ve **Ders Görüntüleyici** seni her kart ve
alıştırmadan adım adım geçirir:

1. **Kartlar** okumak için materyal sunar. Hazır olduğunda
   "İleri"ye tıkla.
2. **Alıştırmalar** neyi hatırladığını sınar. Çekirdek türler:
   - **Eşleştirme** - bir karoya, sonra diğer sütundaki eşine dokun
     (kelime ↔ çeviri); iki taraftan da başlayabilirsin. Bulunan bir
     çiftin her iki karosu **kendi rengini** ve bir **numara
     rozetini** paylaşır, böylece eşleştirme renk körlüğüne karşı
     güvenli biçimde tanınır (yalnızca renkle değil); bir çiftin
     çözülmesi kısa bir **animasyon** oynatır, böylece bağlantı
     kolayca izlenir. Bir çifti değiştirmek için eşleşmiş bir
     karoya, sonra yeni eşine dokun: çift oraya taşınır. Yeni eş
     zaten eşleşmişse iki çift eşlerini değiştirir, yani çift
     sayısı hiç düşmez. Tek bir dokunuş bir çifti asla bozmaz;
     **Ctrl/Cmd+Z** oluşturduğun son çifti geri alır.
   - **Resim seçimi** - ipucuna uyan resmi seç.
   - **Serbest metin** - yanıtı yaz.
   - **Kelime parçaları** - parçalardan bir cümle oluştur.
   - **Boşluk doldurma** - bir cümledeki boşlukları doldur
     (hatalarından hedefli olarak da oluşur, aşağıya bak).
   - **Çoktan seçmeli** - bir ya da (göreve bağlı olarak) birden çok
     doğru yanıtı seç.

   Bunların üzerine bir set **uzantı türleri** getirebilir:
   kategorilere ayırma, hata düzeltme, okuduğunu anlama, puanlı
   sınav ve **sesli dikte** (dinle, sonra yazıya dök).

Bir alıştırma, yazar tarafından atanmış bir **zorluk** taşıyorsa,
küçük bir rozet kademeyi adlandırır (**Kolay / Orta / Zor**). Bu saf
şeffaflıktır: uyarlamalı üretecin bir kartı neden daha erken ya da
daha sık önerebildiğini görürsün - rozet, puanlamayı da sırayı da
asla değiştirmez.

**Boşluk doldurmadaki** bir boşluk dört biçimde gelir: yanıtı *yaz*,
bir listeden bir seçenek *seç*, boşlukları bir
[kelime bankasından](#word-bank) doldur ya da - birden çok yanıt
doğruysa - **"Geçerli olanların tümünü seçin"** (yalnızca tam olarak doğru
kümeyi, ne fazla ne eksik, seçtiğinde doğru sayılan çoklu seçimli bir
boşluk). Çok yanıtlı biçim sayesinde yazarlar, ayrı bir "çoktan seçmeli"
alıştırma türü olmadan *"Bunlardan hangileri asal sayıdır? 2, 4, 5, 9"*
gibi sorular yazabilir. Kendin bir ders oluşturduğunda alıştırma
düzenleyicisinde yazma, seçenek seçme ve kelime bankası arasında seçim
yapar ve yanlış yanıtları da orada girersin.

Üstteki bir ilerleme göstergesi, derste ne kadar ilerlediğini izler.
İstediğin zaman durabilirsin - ilerlemen adım başına kaydedilir ve
kaldığın yerden devam eder. İstisna sınavdır: Başlanmış bir sınav
yalnızca tek seferde yapıldığında geçerlidir, bu yüzden yeniden
açtığında baştan başlar. Başka bir modda başlatılmış bir tur da sınav
olarak devam etmez, bir sınav turu da alıştırma olarak devam etmez; o
zaman ders baştan başlar. Modu bir turun ilk cevabına kadar hâlâ
değiştirebilirsin.

### Kelime bankalı boşluk doldurma {#word-bank}

**Kelime bankası**, boşluklu bir cümlenin altında duran hazır
kelimelerdir. Yanıtı yazmak yerine her boşluğa uygun kelimeyi
yerleştirirsin. Çoğu zaman boşluktan fazla kelime vardır: Artanlar
yanlıştır ve bankada kalır.

| Bölüm | Örnek |
|---|---|
| Cümle | `Biz cumartesi günü ___ birlikte ___.` |
| Kelime bankası | `gidiyor`, `sinemaya`, `gidiyoruz`, `sinemada` |
| Doğru | Biz cumartesi günü **sinemaya** birlikte **gidiyoruz**. |

Alıştırmayı şöyle çözersin:

1. Bir kelimeye dokun. Sıradaki boş yeri doldurur ve kelime bankasında
   soluklaşır.
2. Uymuyorsa dolu boşluğa dokun: Kelime, kelime bankasına geri döner.
3. Tüm boşluklar dolunca **Kontrol et** düğmesine dokun. Doğru boşluklar
   yeşil, yanlışlar kırmızı olur.

Klavyede **Tab** ile bir kelimeye gider, **Enter** ile yerleştirirsin.

**Kelime parçaları** alıştırmasında cümlenin tamamını sen kurarsın.
Kelime bankasında cümle zaten hazırdır, yalnızca boşluklar eksiktir.

Böyle bir alıştırmayı kendin hazırlamak için bkz.
[Kelime bankalı boşluk doldurma oluşturma](../content-creation/overview.md#word-bank-exercise).

### Enter kısayolu

Tüm dersi klavyeyle kullanabilirsin: **Enter**, yanıtlanmış bir
alıştırmayı denetler ve ardından sonraki adıma geçer; serbest metin ve
boşluk doldurma alanları Enter'da gönderir (satır sonu yok). Enter'ın
kendisine ihtiyaç duyan kontrol öğeleri önceliklerini korur. Kısayol
**Ayarlar → Öğrenme** altında değiştirilebilir (varsayılan olarak
açık) ve hataları tekrar etme turunda da ("Hataları tekrar et")
geçerlidir.

### Örnek ve teori bağlantıları

- **Örneği görüntüle:** Bir teori adımı, "Örneği görüntüle" düğmesi
  olarak görünen, ayrıntılı bir örneğe isteğe bağlı bir bağlantı
  taşıyabilir.
- **Teoriyi tekrar oku:** Bir alıştırma, en yakın önceki teoriye
  ölçülü bir bağlantı gösterir; oradan "Alıştırmaya dön" seni
  tekrar göreve getirir. Böylece, ipi kaybetmeden bir kuralı ararsın.

### Derste sesli okuma

Teori adımları sesli okunabilir: adımın sesli okuma düğmesiyle,
**"Tümünü oku"** ile ya da ders seçeneklerindeki **"Otomatik sesli
okuma"** ile her adımda kendiliğinden. Okuma sürerken küçük bir oynatıcı
duraklat/oynat ile önceki ve sonraki adımı sunar. **X** bu ders için
sesli okumayı bitirir; "Otomatik sesli okuma" açıksa sonraki ders yine
sesli okunur. Kalıcı olarak kapatmak için **"Otomatik sesli okuma"**
anahtarını kullan.

Cihazında ve tarayıcında dersin dili için ses yoksa sesli okuma
düğmeleri devre dışıdır ve **"... için ses yok"** der. İşletim sisteminin
ayarlarından o dil için bir ses kur, ardından uygulamayı yeniden yükle.

### Özet

Son alıştırma tamamlandığında **ders özeti** görünür:

- Sonucuna dayalı **0-3 arası yıldız değerlendirmesi**:
  - **3 yıldız** ≥ %90 doğru
  - **2 yıldız** ≥ %75
  - **1 yıldız** ≥ %50
  - **0 yıldız** %50'nin altında

  Setin kendi değerlendirme kuralları olan bir sınavda yıldız
  değerlendirmesi yoktur; setin kararı geçerlidir.
- Hangi alıştırmaları geçtiğini ve hangilerinin hata içerdiğini
  (yanlışlar için doğru yanıtla birlikte) gösteren bir
  **alıştırma-alıştırma dökümü** (ayrıntılı değerlendirmedeki
  cevaplara genel bakış).
- Bu denemenin düzeltilmemiş hataları olduğu sürece **"Hataları düzelt
  (N)"** (aşağıdaki düzeltme turuna bak).
- Sonraki eylemin bir tık uzakta olması için **Sonraki ders**,
  **Tekrar pratik yap** ve **İçerik tarayıcısına dön** düğmeleri.

İlk denemede 3 yıldız alırsan küçük bir kutlama animasyonu oynar.
(İşletim sistemi ayarı "Hareketleri azalt" etkinleştirilmişse,
animasyon buna saygı gösterir.)

### Özeti ayarlama

Ders sonu özetinin hangi bölümleri hangi sırayla göstereceğini
**Ayarlar → Öğrenme** altında seçersin. Bölümler şunlardır: Sonuç ve
istatistikler, XP ödülü, Favori hatırlatması, Sonucu paylaş, Cevaplara
genel bakış, Sonucu dışa aktarma, "Bunları neden kaçırdın", düzeltme turu
ve Sonraki adım önerileri. Varsayılan olarak yalnızca sonuç ve XP ödülü
açıktır: tek bir telefon ekranına sığan kompakt görünüm. Geri kalan her
şey, ayarı değiştirmeden, başlığın hemen altındaki **"Ayrıntılı
değerlendirme"** düğmesiyle açılır. "Devam" eylemleri her zaman görünür
kalır.

### Sonucu dışa aktarma

Özet, **Ayrıntılı değerlendirme** içinde **"Sonucu kopyala"** ve
**"Dosya olarak kaydet"** sunar. Her ikisi de puanını, hata-hata bir döküm (senin yanıtın + doğru yanıt)
ve hâlâ zayıf olan alanları içeren bir **Markdown raporu** üretir.
Rapor, sana hedefli olarak yardımcı olacak bir yapay zeka asistanına
yapıştırmak için uygundur. Dışa aktarma, arka uç olmadan saf bir
üreteçtir ve her iki depolama modunda da çalışır.

---

## Öğe düzeyinde hata izleme

Her alıştırma türündeki her yanlış yanıt, **kaçırdığın somut öğeye**
işaret eden bir satır yazar - tek kelime, çift ya da kalıp. Uygulama
SADECE "Ders 3'te 6/10 aldın" demez; "özellikle *bonjour* ve *merci*
ile zorlandın" der.

Aynı öğeyi **üç kez arka arkaya** doğru yanıtlarsan, o **ustalaşıldı**
olarak işaretlenir - ve tekrar kuyruğundan çıkarılır. Ustalaşılmış bir
öğeyi daha sonra yanlış yanıtlarsan, **geri kayar**. Kaçırılmış bir
ustalık, unutulmuş bir ustalıktır.

---

## Tekrar kuyruğu

Tekrar gerektiren bir veya daha çok öğen varsa, Pano'da
**tekrar kartı** görünür. Şunları gösterir:

- Kaç öğenin vakti geldiğini
- Kaç tanesinin **gecikmiş** olduğunu (planlanan tekrar tarihinden
  sonra)
- Odaklı bir mini-oturum açan **Tekrar oturumu aç** ve aynısını en
  fazla 5 öğeyle yapan **Hızlı tekrar**

Planlama, öğeyi arka arkaya kaç kez doğru yanıtladığına dayalı üç
seviye kullanır:

| Doğru serisi | Sonraki tekrar |
|---|---|
| 0 | 1 gün sonra |
| 1 | 3 gün sonra |
| 2 | 7 gün sonra |
| 3 (ustalaşıldı) | kuyruktan çıkarıldı |

Kuyruk içinde girişler kendiliğinden sıralanır: **gecikmiş olanlar
önce**, ardından **hata sayısına göre azalan**, ardından **en son
hata önce**. Böylece en çok zorlandığın öğeler yukarı çıkar.

### Sınav modu bonusu

Bir öğeyi **Sınav modunda** doğru yanıtlamak, rahat alıştırmada doğru
yapmaktan daha güçlü bir kalıcılık kanıtıdır - onu baskı altında,
anında geri bildirim olmadan hatırladın. Bu yüzden sınavda doğru yapılan
bir öğe, aynı doğru yanıtın alıştırma modunda getireceğinden **daha uzun
bir sonraki tekrar aralığı** kazanır. (Bu, aralığı *kısaltan* ipucu
kullanımının tam tersidir.) Uzatma her iki depolama modunda da
geçerlidir; yalnızca tarayıcıda öğrenenler de aynı planlamayı alır.

---

## Tekrar oturumları

`/review/:setId` altındaki bir tekrar oturumu, kuyruğunun üst
girişlerinden uçuş anında bir **mini-ders** sentezler. Karma
strateji:

- Bir kelimeyi başlangıçta bir **eşleştirme** ya da **resim seçimi**
  alıştırmasında kaçırdıysan, tam olarak bu alıştırmayı yeniden
  yaparsın (taze karıştırmayla - saf kas hafızası değil).
- Bir şeyi **serbest metin** ya da **kelime parçalarında**
  kaçırdıysan, tekrar tam olarak kaçırılan kelimeyi hedefleyen bir
  **boşluk doldurma** alıştırması üretmeye çalışır. Aynı bilgi farklı
  biçimde - yalnızca belirli bir alıştırma formatının tekrarı değil,
  esneklik eğitilir.
- Bir öğe için temiz bir boşluk doldurma oluşturulamıyorsa (örneğin
  orijinal prompt yanıtı cümlede içermiyorsa), tekrar sessizce orijinal
  alıştırmayı oynatır. Asla bozuk ya da boş bir adım almazsın.

Bir tekrarın her adımı derslerinden birinden gelir. O dersin
alıştırmadan önce bir teori bölümü varsa, adım **"Teoriyi tekrar
oku"** düğmesini gösterir: düğme o dersin teorisini, dersin
başlığıyla birlikte bir pencerede açar. Pencereyi kapattığında aynı
adıma dönersin; cevabın ve ilerlemen olduğu gibi kalır.

Bir tekrar oturumunu tamamladığında aynı değerlendirme + yıldız +
öğe izleme mekanizması çalışır. Tekrarlar yoluyla 50 öğeye ustalaş ve
**Tekrar Ustası** rozetini kazan.

## Ders sonu düzeltme turu

Bir dersi hatalarla tamamladığında, kompakt özet devam eylemlerinin
hemen üstünde **"Hataları düzelt (N)"** gösterir; N, bu denemenin henüz
düzeltilmemiş hatalarının sayısıdır. Düğme **düzeltme turunu** doğrudan
ilk alıştırmada açar ve hiçbir ayarı değiştirmez. **Ayrıntılı
değerlendirmede** ya da bölümü **Ayarlar → Öğrenme → Ders sonrası
özet** altında işaretlersen tur, özette **"Hatalarını düzelt"** bölümü
olarak yer alır ve **"Şimdi düzelt"** ile açılır. Bu tur dersteki en
fazla beş somut hatayı alır ve her birini tam olarak kaçırılan
kelimeyi / kaçırılan artikeli hedefleyen taze bir boşluk doldurma
olarak sunar.

- **İstediğin zaman atlanabilir.** Devam eylemleri görünür kalır -
  düzeltme turu gönüllü bir alıştırmadır, bir gate değil.
- **Yalnızca düzeltilecek bir şey varsa görünür.** Kusursuz puanlı
  dersler onu tamamen atlar. Hatalar temiz bir boşluk doldurmaya
  dönüştürülemiyorsa (nadiren), bölümün adı **"Hatalarını tekrarla"**
  olur ve kaçırdığın alıştırmaları orada yeniden yaparsın.
- **Tamamlanan her boşluk doldurma, ustalığa sayılır.** Düzeltme turu,
  ana dersle aynı öğe-izleme veri kayıtlarını yazar; bu öğelerdeki
  serin 3-doğru ustalık eşiğine doğru ilerler.

Sonunda, ek alıştırmanın etkisini görmen için kısa bir "{n} öğe
iyileştirildi" satırı görünür.

Turdan sonra ya da bu denemenin bir hatası düzeltilir düzeltilmez
altında **"Düzeltmelerin"** görünür: "İlk deneme: Y sorudan X doğru",
"M hatadan N tanesi düzeltildi" ve her hata, durumuyla birlikte
(**Düzeltildi** / **Henüz düzeltilmedi**), ilk yanıtın doğrusunun
yanında ve hata açık kaldığı sürece alıştırmanın açıklaması. Özetten
açtığında **"Hataları tekrar et"** sonunda da aynı genel bakışı
gösterir. Kompakt özet, bir şey düzeltilir düzeltilmez "M hatadan N
tanesi düzeltildi" gösterir; tüm hatalar düzeltildiğinde "Hataları
düzelt (N)" düğmesi kaybolur. **Ayrıntılı değerlendirmede** cevaplara
genel bakış ve "Bunları neden kaçırdın" her hatayı **Düzeltildi** ya da
**Henüz düzeltilmedi** olarak işaretler; düzeltilen bir hata orada
listelenmeye devam eder.

## Görsel diff geri bildirimi

Yanlış serbest metin ve kelime parçaları
yanıtları artık girdin ile kanonik yanıt arasında **Token düzeyinde
bir diff** gösterir. Üç renk, asla yalnızca renk değil:

- **Kırmızı üstü çizili** - yazdığın ve oraya ait olmayan (renk körü
  kullanıcılar için bir × işaretiyle).
- **Yeşil** - kanonik yanıtın içerdiği ve senin gözden kaçırdığın (bir
  + işaretiyle).
- **Sarı** ok ile → - hafifçe yanlış bir kelime, `senin-kelimen` →
  `beklenen` olarak gösterilir.

Ekran okuyucular her işareti arayüz dilinde bir cümle olarak okur,
örneğin "Fazla: …", "Eksik: …" ya da "Yazdığın: …, beklenen: …";
görünen simgeleri atlarlar.

Aynı diff, ders özetinde her alıştırmanın dökümünde görünür - kullanıcı
girdisi deposunun bildiği her serbest metin veya kelime parçaları
yanıtı için.

---

## XP ve rozetler

Tamamlanan her ders, bir yıldız formülüne göre XP kazandırır:

- **30 XP** taban
- Kazanılan **her yıldız için +10 XP** (0 → 0, 1 → +10, 2 → +20,
  3 → +30)
- İlk denemede 3 yıldız alırsan **+20 XP bonus** (her adım deneme = 1
  ile, tekrar yok)
- Sohbet oturumlarındaki ile aynı **günlük seri çarpanı** (arka arkaya
  her gün +%25, 7 günde sınırlanır)

Dersler etrafında dört yeni rozet açılır:

- **İlk ders** - ilk içerik dersini tamamla.
- **10 ders tamamlandı** - 10 içerik dersini tamamla.
- **3-yıldız serisi** - arka arkaya üç dersi 3 yıldızla geç.
- **Tekrar Ustası** - dağıtık tekrar yoluyla 50 öğeye ustalaş.

Ders tamamlamaları **günlük serine** de sayılır, böylece içerik
dersleriyle öğrenmek, ısı haritasını sohbet oturumlarıyla aynı şekilde
doldurur.

---

## Depolama modları

Dersler **her iki** depolama modunda da çalışır - API (arka uç) ve
Dexie (yalnızca tarayıcı / GitHub Pages). Öğe düzeyinde hata izleme ve
SRS planlaması, yalnızca tarayıcı modunda IndexedDB'ye karşı aynı
şekilde çalışır, böylece herkese açık GitHub Pages sayfasını ziyaret
eden kullanıcılar, arka uç olmadan tam tekrar döngüsünü alır.

Gamification de eşitlenmiştir: Yalnızca tarayıcı
modunda, tamamlanan dersler için sunucu modundaki ile **aynı XP ve
ders rozetlerini** kazanırsın - yıldız, Streak ve rozet mantığı
TypeScript'e taşınmış ve aynı altın değerlere karşı güvence altına
alınmıştır. Ders tamamlamada modlar arasında artık işlevsel bir fark
yoktur.

---

## Gizlilik

Tüm ders ilerlemeleri, öğe-hata satırları, tekrar-kuyruğu durumları ve
planlama verileri saklanır: Yerel modda tarayıcında (IndexedDB), API
modunda uygulamanın bağlı olduğu arka ucun veritabanında; bu arka ucu
kim işletiyorsa bu veritabanına erişebilir. API modunda çevrimdışıyken
oluşan ders ilerlemesi ve ses kayıtları, aktarılana kadar tarayıcında
bekler (bkz. [Yedekleme](../features/backup.md)).
Başkaları bunların bölümlerini yalnızca bir özellik onlara ihtiyaç
duyduğunda alır. Buna bir örnek yapay zeka sohbet oturumudur:
Derslerin kendisi yapay zeka kullanmaz, ama bir yapay zeka sohbet
oturumu yapay zeka sağlayıcına, başka şeylerin yanı sıra,
tamamladığın dersleri sonuçlarıyla birlikte ve son hatalarını, her
birini cevabın, doğru cevap ve onu kaç kez yaptığınla birlikte
gönderir. İçe aktarılan bir sohbetten başlatılan bir oturum, ilerlemen
yerine o sohbetin analizini ve geçmişini gönderir.
[Gizlilik politikası](../legal/privacy.md), hangi verilerin ne zaman
başkalarına gittiğini açıklar.
