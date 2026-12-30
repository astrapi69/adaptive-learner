# Yenilikler (v1.61 – v2.20)

v1.61.0'dan bu yana çıkan sürümlere kullanıcı odaklı bir genel bakış.
Sürüm başına eksiksiz, teknik notlar
[GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases)
altında bulunur.

---

## v2.20.2 - Kendi derslerin yeniden kaydedilebiliyor

- **Masaüstü uygulaması ve kendi sunucun (güncelleme önerilir)**: v2.19.0'dan
  beri kendi oluşturduğun dersler orada kaydedilemiyordu. "Ders oluştur" ve
  "Tablo içe aktar" bir hata mesajıyla bitiyordu. Tarayıcıdaki çevrim içi
  sürüm etkilenmedi.
- **Doğrudan bağlantılar**: Yeni bir tarayıcıda bağlantısıyla açtığın ders artık
  her zamanki gibi sayılıyor. Şimdiye kadar sonrasında ilerleme ve tekrarlar
  eksikti.

## v2.20.1 - Launcher'daki temizlik artık öğrenme verilerini silmiyor

- **Linux'ta launcher (güncelleme önerilir)**: Uygulama aynı bilgisayarda
  kaynak koddan da çalışıyorsa "Şimdi temizle" veritabanını ve yapay zekâ
  anahtarlarını siliyordu. Eski launcher'larda bu düğmeye basma. Launcher ile
  yapılan bir kurulumun verileri etkilenmedi.

## v2.20.0 - Tablolar derse dönüşüyor, kalıcı bilgi

- **Tablo içe aktar**: İçerik > İçe aktar altında Excel, LibreOffice ya da
  Google Sheets hücrelerini yapıştır veya bir CSV dosyası seç. Sütunlarda
  ne olduğunu belirt, uygulama dersleri oluşturur.
- **Set gönder**: Kendi setindeki „Gönder“, cihazının paylaşım menüsünü seti
  dosya olarak ekleyip açar.
- **Yazarken önizleme**: Ders oluşturucu, alıştırmayı öğrenenin göreceği
  gibi gösterir; düzenleyicinin yanında ya da telefonda bir geçiş düğmesinin
  arkasında.
- **Kelime bankası**: Boşluk doldurma alıştırması, yazmadan, bir bankadaki
  kelimelerle yanıtlanabilir. Nasıl yanıtlanacağını ders oluşturucuda
  seçersin.
- **Kalıcı olan**: İstatistik sayfası, zamanı gelen tekrarlardan kaçını
  ipucu olmadan doğru yanıtladığını ve bunun öğrenme saati başına kaç
  ettiğini gösterir.
- **Daha küçük yedekler**: İndirilen setler yedeğe başvuru olarak girer ve
  geri yüklerken yeniden indirilir. „İndirilen içeriği dahil et“ ile
  tamamı girer. Yedek biçimi artık 1.12.0; eski yedekler yine geri
  yüklenebilir.
- **Düzeltildi**: Biten bir ders artık duraklatılmış görünmez. Bir seçenek
  seçince sayfa artık kaymaz. Sesli okuma artık başka bir dilin sesini
  kullanmaz. Bozuk bir ders artık setindeki diğer dersleri gizlemez.

## v2.19.0 - Günlük plan, bağlamıyla tekrar

- **Günlük plan**: Pano gününü planlayabilir. Ayarlar > Öğrenme >
  Motivasyon ve rutin altında aç. Bekleyen tekrarları ve başladığın her
  setin sıradaki dersini günlük süreye yerleştirir, sığmayanı gösterir ve
  „Bugünün ünitesine başla" sıradaki öğeyi açar. İkinci bir ayar planın ne
  kadarının yeni konuya ayrılacağını belirler. Plan açıkken günün
  görevleri plana uyar.
- **Dakika cinsinden günlük hedef**: Günlük hedef dakika sayar ve bir
  ilerleme halkası olarak görünür.
- **Bağlamıyla tekrar**: Her tekrar adımı, geldiği dersin teorisini sunar.
  Tekrar oturumunda, karışık oturumda, sonsuz alıştırmada, uyarlanabilir
  derste ve „Hataları tekrar et" içinde bir eşleştirme alıştırması,
  „Terim / Çeviri" yerine setinin sütun başlıklarını ve sesli okumasını
  korur; örnekler dersteki gibi görünür. Odak alanları ve tekrar raporu her
  öğeyi iç kimliğiyle değil metniyle adlandırır.
- **Kompakt başlık**: Telefonda ya da klavye açıkken dersler kompakt bir
  başlık gösterir; Seçenekler düğmesi başlığı ve oturum ayrıntılarını
  açar. Dar bir telefonda ders seçenekleri ekranın içinde kalır. iPhone'da
  Safari'de bir cevap yazıp devam ettikten sonra sayfa yarı kaymış kalmaz.
- **Yedekler**: Bir yedek yalnızca mevcut öğrenciyi kaydeder. Geri
  yüklerken, geri yükleyen cihazın tanılama günlüğü ve tanılama anahtarı
  değişmez; Ayarlar > Veri > Veri dışa aktarımı altındaki tam yedek,
  „Yedek oluştur" ile aynı içeriği taşır. Yedek biçimi 1.10.0'da kalır.
- **Dersler ve setler**: Latin dışı bir yazıyla başlıklandırılmış dersler
  artık aynı sette toplanmaz ve bir ders oluşturmak aynı adlı kendi setini
  artık değiştirmez. Kendi derslerin „Kendi dersin" gösterir. Bir içerik
  deposunu kaldırmak, onayda yazdığı gibi indirilmiş derslerini siler.
  Yeni yayımlanmış bir sete giden kısa bağlantı onu ilk ziyarette açar.
- **Bir yapay zekâ ile ders yazmak**: Yeni bir yardım sayfası, bir sohbet
  yapay zekâsına verilecek herkese açık bağlantıları listeler, kopyalanacak
  bir istem sunar ve sonucun nasıl denetleneceğini gösterir.

## v2.18.0 - Yedeğe sıfırlama, daha sakin tekrar

- **Yedeğe sıfırla**: Bir yedeği geri yüklerken artık iki seçenek var.
  "Birleştir" varsayılan olarak kalır ve hâlâ hiçbir şeyi silmez. "Yedeğe
  sıfırla", bir onaydan sonra ilerlemeni, kendi derslerini ve indirdiğin
  setleri yedeğin durumuna getirir ve bunlarda daha yeni olanı kaldırır.
  Ayarlar, yedekte bulunduğu ölçüde yedekten alınır; geri kalanı, örneğin
  yedekten sonra verilen bir set durumu, olduğu gibi kalır. Onay, önce
  şimdiki durumun bir yedeğini önerir. Ya tamamen olur ya hiç olmaz, yapay
  zeka anahtarlarını ve diğer profilleri korur ve başka bir profile ait
  yedek için sunulmaz. Geri yükle düğmesindeki sayı, geri yüklemenin
  uyguladığı kuralın aynısıyla neyi ekleyip güncelleyeceğini söyler ve geri
  yükleme, yedekten sonra kendi setlerinden birinden kaldırdığın bir dersi
  geri getirir.
- **Tekrar yalnızca sunabildiğini sayar**: alıştırması veya dersi bir set
  güncellemesiyle kaldırılan öğeler artık sonsuza dek vadesi gelmiş kalmaz;
  panel, başlıktaki rozet ve hatırlatma bunları saymayı bırakır. İçeriği
  kalıcı bir kimlik almadan önce kaydedilen tekrar kartları ilerlemesini
  korur. Tekrar özeti, hiçbir soru oluşturulamadığında artık yeni bir tur
  önermez.
- **Paylaşılan setler**: paylaşılan bir sete, alıcının açabileceği kısa bir
  bağlantı verilir. Tek bir dersi GitHub jetonu olmadan paylaşırken ders
  artık GitHub'ın açtığı adrese girmez; dosyayı indirir ve yapıştırırsın.
  Kısa bir bağlantı hiçbir set bulamazsa ve uygulamanın daha yeni bir sürümü
  varsa, sayfa önce güncellemeyi önerir; ardından aynı bağlantı yeniden
  açılır.
- **Dersler ve setler**: bir dersi açarken ilk adım artık kaymaz, böylece
  dokunuş gördüğün seçeneğe denk gelir. Bir setin iki sürümünü tutan bir
  cihaz artık yenisini okur.
- **Dürüst ayarlar**: "Yapay zeka yanıtlarını otomatik oynat" anahtarı hiçbir
  işe yaramadığı için Ayarlar > Ses bölümünden kalktı. Eşitleme alanı,
  eşleştirme ve eşitlemenin hâlâ hazırlık aşamasında olduğunu söyler.
- **Yedekler**: bu sürümle alınan yedekler 1.10.0 biçimini kullanır. Daha
  eski her yedeği okur. Bu sürümle alınan bir yedeği bu sürümde veya daha
  yenisinde geri yükle; daha eski bir sürüm, bir öğenin neden
  kaldırıldığını bildiren bilgiyi atar.

## v2.17.1 - Künyedeki iletişim adresi

- **Künye ve gizlilik politikası**: doğru iletişim adresini,
  asteri.raptis@gmail.com, sekiz yardım dilinin hepsinde gösterir. v2.17.0
  orada GitHub e-postaları için kullanılan ve sorulara yönelik olmayan
  adresi gösteriyordu.

## v2.17.0 - Cihazından çıkanlar, düzeltmeler ve sınavlar

- **Gizlilik**: gizlilik politikası yeniden yazıldı ve sekiz yardım dilinin
  hepsinde mevcut. Verilerin cihazından ne zaman ve nereye çıktığını anlatır
  ve hukuki bir metin olarak resmî hitap biçimini kullanır. Dokümantasyon
  sayfaları artık barındırıldıkları GitHub Pages dışındaki sunuculardan
  hiçbir şey yüklemez ve aramaları artık senin arama terimlerini sonuçların
  adreslerine eklemez. Bir öğrenme içeriğinin veya bir yapay zeka yanıtının
  bir web adresi üzerinden yerleştirdiği görseller ve videolar bağlantı
  olarak görünür ve GitHub'da olsalar bile ancak sen tıkladıktan sonra
  yüklenir; bir setin kendi dosyaları olarak getirdiği alıştırma görselleri
  eskisi gibi setle birlikte gelir. Uygulamadaki bağlantılar referrer
  göndermez.
- **Sesli okuma**: uygulama cihazındaki bir sesi tercih eder. Çevrimiçi bir
  ses yalnızca cihazda o dil için ses olmadığında, kendin bir tane
  seçtiğinde veya tarayıcı, bir sayfa yüklendikten kısa süre sonra
  seslerini henüz bildirmemişken okur; bu durumda tarayıcı kendi varsayılan
  sesini kullanır ve bu ses çevrimiçi bir ses olabilir. Sesli okuma
  oynatıcısındaki X, bu ders için sesli okumayı bitirir.
- **Hata raporu ve yapay zeka**: ortam bilgisi ve işlem geçmişi artık
  önceden işaretli gelmez ve yalnızca sen işaretlersen rapora girer. Yapay
  zeka denetimlerinin notları artık neyin gönderildiğini söyler. İçe
  aktarılmış bir sohbetten başlatılan bir oturum, açılışını yapay zekaya
  yalnızca bir kez gönderir, her yeniden yüklemede değil.
- **Hataları düzeltme**: bir turda hata olduysa kısa özet «Hataları düzelt»
  seçeneğini sunar. Ardından «Düzeltmelerin» neyin düzeltildiğini ve neyin
  henüz düzeltilmediğini gösterir ve ayrıntılı değerlendirme her hatayı aynı
  şekilde işaretler. Özete ulaştığında ders tamamlanmış olur ve özet bu
  turun süresini gösterir.
- **Sınavlar**: bir set kendi değerlendirme kurallarını getiriyorsa sınav bu
  kurallara göre değerlendirilir. Başlanmış bir sınav yalnızca tek seferde
  yapılırsa sayılır ve devam ettirilmek yerine baştan başlar; başka bir
  modda başlanan bir tur da sınav olarak devam etmez. Modu ilk yanıta kadar
  değiştirebilirsin.
- **Öğrenmeye devam ve dokunma**: duraklatılmış bir ders, en son ziyaret
  ettiğin adımda açılır. Bir dokunuş, iPhone'da da, gördüğün şeye isabet
  eder ve zaten eşlenmiş bir eşleştirme kutusuna dokunuş, çifti bozmak
  yerine o kutuyu seçer. Uygulamayı yükleme ipuçları panoda kartlar olarak
  yer alır ve artık hiçbir düğmeyi örtmez.
- **Yedekler**: başka bir profilin yedeğini içe aktarırsan o profilin
  öğrenme ilerlemesi etkin profile geçer ve iletişim kutusu bunu önceden
  söyler. Rozetler ve seri korunur; bağlı depolar, kullanılan davetler ve
  yapay zeka denetim raporları da yedekle birlikte gelir.
- **v2.17 yedekleri**: bu sürümden bir yedeği yalnızca v2.17 veya daha yeni
  bir sürümde geri yükle; eski sürümler yeni kısımları uyarı vermeden atlar.
  Tarayıcı sürümünden bir yedeği masaüstü uygulamasında geri yüklemeden önce
  masaüstü uygulamasını güncelle.
- **Ders oluşturma ve paylaşma**: yerel olarak kaydetmek, tek bir
  alıştırmayla bile, yalnızca geçerli bir ders gerektirir; asgari
  gereksinimler ancak paylaşırken geçerlidir. «Kaydet ve paylaş», kaydedilen
  ders için paylaşımı açar ve dil öğretmeyen bir seti seviye olmadan
  paylaşırsın.
- **Kendi dilinde**: depo doğrulamasının hataları, Markdown ve PDF raporları
  ve tarayıcı sekmesindeki başlık arayüz dilinde görünür ve ekran okuyucular
  yanıt karşılaştırmasını ve yıldızları bu dilde okur. Her yardım sayfası
  artık sekiz yardım dilinin hepsinde var ve uygulama ile yardım tutarlı
  olarak «oturum» ve «seri» der.

## v2.16.0 - Ne olduğunu söyleyen hatalar, dersler için tek kural seti

- **Görünür hatalar**: başarısız bir öğretmen yanıtı boş bir balon yerine
  «Tekrar dene» içeren bir mesaj gösterir ve geçmişi yüklenemeyen bir oturum
  silinmiş gibi görünmek yerine bunu söyler. Çöken bir sayfa geri dönüş
  yolu ve bir bildirme düğmesi sunar; bağlantı yokken uygulama «Sunucuya
  bağlanılamıyor» der.
- **Tek kural seti**: alıştırma düzenleyicisi, paylaşım kontrolü ve depo
  doğrulaması içerik motorunu izler. Bir eşleştirme için tek bir tam çift
  yeterlidir ve serbest metin yanıtları büyük-küçük harfi yalnızca alıştırma
  bunu istediğinde ayırt eder.
- **Masaüstü uygulaması**: kartlardan oluşturulan eşleştirmeler çiftlerini
  gösterir, dersler setlerinin dil çiftini devralır ve ASCII dışı harfler
  içeren set kimlikleri kabul edilir.
- **Yedekler** saklanan her alanı içerir ve masaüstü uygulaması ile tarayıcı
  sürümü arasında geri yüklenebilir; tarayıcı yedekleri API anahtarınızı asla
  içermez; «Tüm verileri sil» her şeyi boşaltır.
- **Dersler**: ders sırasında ekran açık kalır, uygulama değiştirmek
  konumunuzu kaydeder ve «Baştan başla» önce sorar.
- **Telefonlar**: 1280 px'in altında kompakt menü kullanılır; pano, ilerleme
  grafikleri ve listeler ekrana sığar.

## v2.15.0 - Daha derin alıştırmalar, kısa ders özeti

- **Parametrik alıştırmalar**: Bir ders, değerleri her denemede yeniden
  belirlenen değişkenler tanımlayabilir; sayısal yanıtlar belirli bir
  tolerans içinde değerlendirilir.
- **Üç yeni alıştırma türü**: Hotspot, Parsons ve Sıralama; üçü de Ders
  Oluşturucu'da hazırlanabilir.
- **Yanıttan sonra açıklamalar**; metinden bir ders oluşturduğunda bunları
  yapay zeka senin için yazabilir.
- Özet bölümlerini özelleştirmediysen ders sonunda **kısa bir özet** (sonuç
  ve XP) görünür; **Ayrıntılı değerlendirme** tam incelemeyi açar.
- **Ayarlar yeniden düzenlendi**: **Öğrenme** ve **Veri** sekmelerinde bölüm
  çubuğuyla başlıklı bölümler; masaüstü uygulaması yüklü eklentilerini
  listeler.
- **İçeriklerim** altındaki **Yenile**, ilerlemeni etkileyecek olanlar hariç
  mevcut tüm set güncellemelerini tek seferde uygular; içerik merkezinin
  artık kendi **Oluştur** sekmesi var.
- Künye ve gizlilik politikası artık Almanca ve İngilizce; telefonda iOS
  klavyesi, kalabalık başlıklar ve merkez sayfalarının sekme çubukları için
  düzeltmeler.

## v2.14.0 - Oyun modu ve arcade

- **İsteğe bağlı oyun modu**: kombo serileri, uçuşan puanlar, kontrol
  noktaları, yanıt fiziği, kalpler ve geri sayım, ayrıca kendine ait bir ses
  seti.
- XP ile açılan **Arcade mini oyunları** (Öğrenme Hafıza Oyunu, Snake,
  TicTacToe, Simon) ve set tamamlandığında yıldırım turları.
- Maskot renk çeşitleri; seviyeye ve rozet kazanımlarına bağlı avatar ön
  ayarları ve çerçeveleri.
- **Set sayfaları** derslerini ilerlemeleriyle listeler, bir dersten çıkınca
  setine geri dönülür ve set tamamlandığında bir değerlendirme setteki tüm
  hataları bir araya getirir.
- Ayarlara **Tanılama ve destek** sekmesi eklendi.
- Oluşturma sihirbazında üç yeni uzantı türü: Konuş & kaydet, ses seçimi,
  ses karoları.

## v2.13.0 - Alıştırma türlerini dönüştürme

- Ders düzenleyicide **bir alıştırmanın türünü yerinde değiştir**; içerik
  korunabildiği ölçüde tekrar geçmişi aktarılır ve dönüştürmenin boş
  bıraktığı alanları yapay zeka doldurur.
- İndirilmiş bir sette doğrudan **Kopya olarak düzenle**; kopyan senin kendi
  düzenlemen olarak işaretlenir ve bir seti yeniden içe aktarmak, değişmeyen
  alıştırmaların tekrar geçmişini korur.
- Ders sonundaki düzeltme turu yanıtlarını yeniden kaydeder ve sesli okuma
  ekranı açık tutar.

## v2.12.0 - Bir seti baştan başlatma

- Tamamlanmış bir seti **yeni bir tur** olarak baştan başlat; aralıklı
  tekrar geçmişin kaldığı yerden devam eder.
- Sağlayıcı anahtarlarını bir Topos `.alk` dışa aktarımından içe aktar;
  **Perplexity** yapay zeka sağlayıcıları arasına katıldı.

## v2.11.0 - Kararlı ilerleme

- Öğrenme ilerlemesi **kalıcı alıştırma kimliklerine** bağlanır. İlk
  başlatmada bir kez çalışan yerel bir geçiş, mevcut ilerlemeyi yeni
  anahtarlara taşır; böylece içerik düzeltmeleri tekrar kartlarını artık
  sahipsiz bırakmaz.
- Eşleştirme alıştırmaları yeniden tasarlandı: yardım düğme satırında,
  ilerleme sayacı üstte.

## v2.10.0 - Güvenlik: varsayılan olarak yalnızca yerel

- **Güncelleme önerilir.** Masaüstü başlatıcısı ve compose dosyası
  uygulamayı artık `127.0.0.1` adresine bağlar. Önceden aynı ağdaki herkes,
  kayıtlı yapay zeka anahtarları dahil, uygulamayı kimlik doğrulaması
  olmadan açabiliyordu.
- Uygulamaya bilerek başka bir cihazdan erişmek istiyorsan `.env` içinde
  `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` ayarla; bunu yalnızca güvendiğin
  bir ağda yap.

## v2.9.0 - Başlatıcı yeniden kapatılabiliyor

- İndirilen başlatıcı, penceresini kapattığında sistem tepsisi olmayan
  masaüstlerinde de (örneğin Ubuntu GNOME) sonlanır. Uygulama Docker'da
  çalışmaya devam eder.
- Belirlediğin ders sırası artık öğrenme akışını yönlendirir ve düzenleme
  tek tek derse aittir.

## v2.7.0–v2.8.2 - Başlatıcı yayımlanmış bir imaj kullanıyor

- Masaüstü başlatıcısı, senin bilgisayarında derlemek yerine **yayımlanmış,
  doğrulanmış bir imajı indirir** (v2.7.0 etiketlendi, ancak değişiklikleri
  kullanıcılara ilk kez v2.8.0 ile ulaştı).
- Düzeltilen Japonca, Korece ve Çince A1 derslerindeki tekrar ilerlemesi
  sahipsiz kalan kullanıcılara bir kurtarma bildirimi yardımcı olur; önce
  bir yedek sunar ve hiçbir zaman kendiliğinden çalışmaz.
- **Güvenlik yaması v2.8.1/v2.8.2 (güncelleme önerilir)**: v2.8.0 imajı
  imaj modunda beyaz bir sayfa gösteriyordu, ayrıca yalın konteyner artık
  hata ayıklama modunda başlamıyor.

## v2.6.0–v2.6.1 - Yeni oturum sohbeti, kitaplardan dersler

- **Oturum sohbeti** assistant-ui üzerine yeniden kuruldu.
- **Bir kitaptan ders oluştur**: EPUB, TXT, MD veya DOCX yükle, bölümleri
  seç ve seçilen her kısım için bir ders üret.
- Dikte düzenleyicisi ses dosyası yüklemeyi kabul eder; içerik setleri
  manifestleri üzerinden gizlenebilir.
- Başlatıcı: bağlama duyarlı Docker algılama ve çevrilmiş bir başlatıcı
  arayüzü.

## v2.5.0 - Eksiksiz alıştırma hazırlama

- Her temel alıştırma türü **Ders Oluşturucu'da düzenlenebilir**,
  alıştırmalar elle eklenebilir ve çoktan seçmeli sorular tek veya çoklu
  yanıt moduyla hazırlanabilir.
- Bir **uzantı hazırlama sihirbazı** kategorilendirme, hata düzeltme,
  okuduğunu anlama ve notlu testi kapsar; **sesli dikte** bir uzantı türü
  olarak eklendi.

## v2.4.0 - Gelişmiş ders hazırlama

- **Yapıştırılan ders kitabı metninden** bir bilgi dersi oluştur, kendi
  derslerinden birini düzenle, kendi derslerini bir sette birleştir ve kart
  resimleri yükle.
- Serbest metin alıştırmaları **birden fazla yanıtı** kabul eder ve yanlış
  bir yanıtta **yapay zekadan ikinci görüş** sunar.
- Ayarlar'daki **Yapay zeka** sekmesi doğrudan anahtar içe aktarmaya
  yönlendirir.

## v2.3.0 - Ders oynatıcısı yenilendi

- Daraltılabilir seçenekler paneli, alt çubukta duraklatma düğmesi ve daha
  ince bir başlık alanı.
- **Önce dinlemeye dayalı sesli alıştırmalar**.
- Ders ve set dosyalarının daha sağlam içe ve dışa aktarımı.

## v2.2.0 - Uzantı alıştırmaları

- Yapay zekanın hazırladığı dört **uzantı alıştırma türü** ve yerleşik
  çoktan seçmeli.
- Depo kaydetme akışına sahip, federe bir **içerik deposu kayıt defteri**.
- Alt sekme çubuğu olmadan daha sade mobil gezinme.

## v2.1.0 - Yayından sonra ince ayar

- Bir içerik deposunu kaldırmak Pano'da, tekrar kuyruğunda veya
  duraklatılmış derslerde **artık hayalet ilerleme bırakmıyor**.
- Ayarlar yeniden düzenlendi; Öğrenme yolu düzeltmeleri, kolayca bulunan
  bir **Yapay zekâya sor** düğmesi ve daha sağlam içerik eşitlemesi.

## v2.0.0 - Herkese açık lansman

- Geniş bir kitle için ilk sürüm: ücretsiz ve açık kaynak (MIT), çevrimdışı
  öncelikli, hesap gerektirmez, aralıklı tekrar, kendi yapay zeka anahtarını
  kullan, kendi derslerini hazırla ve paylaş, PWA olarak kurulabilir.
- Teknik bir kırılma değil, bir lansman kilometre taşı: v1.99.0'a göre
  geriye dönük uyumsuz bir değişiklik yok.

## v1.99.0 - Mobil sağlamlaştırma

- **Dokunulabilir yanıt düğmeleri olarak çoktan seçmeli**; bu, iPhone'da
  yanlış algılanan dokunuşları giderir.
- Cihaz düzeltmeleri: iOS odak yakınlaştırması, iPhone silme menüsü ve
  hatırlanan arayüz dili.
- Keşfet'te içerik dili filtresi, İçeriklerim'de çoklu seçim, isteğe bağlı
  otomatik ilerleme ve satır içi çözümlü örnekler.

## v1.97.0–v1.98.0 - İçerik merkezi yeniden tasarlandı

- **İçeriklerim** yalnızca indirilmiş içeriği gösterir; içe aktarma ve
  oluşturma **İçe aktar** sekmesine taşındı; liste veya ızgara görünümü ve
  kompakt bir arama ve filtre çubuğu.
- Daraltılabilir masaüstü kenar çubuğu ve silme seçeneğiyle set başına durum
  (Etkin, Ertelendi, Tamamlandı).
- Dikey masaüstü gezinmesi ve tek bir sete doğrudan bağlantılar; boşluk
  doldurmada "Geçerli olanların tümünü seçin"; sınav yanıtları tekrar
  aralıklarını uzatır; yapay zeka anahtarlarının parolayla şifrelenmiş
  `.alk` dışa aktarımı.
- İspanyolca ve Fransızca çeviriler gözden geçirildi.

## v1.95.0–v1.96.0 - Ders modları

- Bir dersi veya seti **Alıştırma, Sınav, Süreli veya Karışık** modunda
  oyna, ayrıca "Hataları çalış"; gecikmeli geri bildirimli sınav modu,
  sonuç görünümü, geçti ya da kaldı bilgisi ve XP bonusu.
- **Ters ve Sonsuz** modları, içerik paylaşmak için davet kodları ve
  verileri çevrimiçi sürümden yerel bir kuruluma taşıma.
- Bir seti bir GitHub deposuna dışa aktarma.

## v1.92.0–v1.94.1 - Çevrimdışı ve başlatıcı sağlamlaştırması

- Kurulu PWA amaçlandığı gibi **tarayıcı depolama modunda** çalışır;
  çalışma kılavuzu, telaffuz ve kimlik için düzeltmeler de geldi.
- **Masaüstü başlatıcısı**: görünür ilerlemeli, Docker öncelikli akış,
  yapılandırılabilir portlar ve tek, kalıcı bir pencere; Windows başlatıcısı
  yeniden derleniyor.
- Yapay zeka içerik denetimi iletişim kutuları masaüstünde kaydırılabilir ve
  denetimi hangi sağlayıcı ile modelin yaptığını gösterir.

## v1.91.0 - Gezinmenin yeniden yapılandırılması

- **Ana gezinme 12'den fazla girişten 7 gruplu girişe indirildi**
  (Pano, Öğrenme yolu, İçeriğim, Keşfet, İlerleme, Ayarlar, Yardım);
  hiçbir işlev kaybolmadı, her sayfaya erişilebiliyor
  ([Gezinme](user-guide/navigation.md)).
- **Mobil alt sekme çubuğu** (Öğren / İçerik / Keşfet / İlerleme /
  Daha fazla) ve bir "Daha fazla" alt sayfası.
- **ProgressHub** (`/progress`) Genel bakış / İstatistikler / Yollarım
  bölümlerini sekmelerde toplar; **DiscoverHub** (`/discover`) bir
  İçe aktar sekmesi kazanır. Eski bağlantılar yönlendirmeler sayesinde
  çalışmaya devam eder.
- PWA güncelleme bildirimi, bir güncellemeyi kabul ettikten sonra artık
  yeniden görünmüyor.

## v1.90.0 - Yapay zeka ile alıştırma üretimi + otomatik güncelleme

- **Yapay zeka alıştırma üretim hattı**: yalnızca teori içeren bir ders
  için kalite kontrolü, tür dengeleme, geri bildirimle yeniden üretme ve
  tüm set için toplu üretimle alıştırmalar üret
  ([Yapay zeka ile alıştırma üretimi](features/ai-exercise-generation.md)).
- Eşleştirme alıştırmasında **animasyonlu çift çözümü**.
- Yapılandırılmış sağlayıcılar genel bakışında **sağlayıcı başına Test et
  düğmesi** ([Ayarlar](user-guide/settings.md)).
- GitHub Releases API üzerinden **masaüstü otomatik güncelleme
  denetleyicisi**.
- Yapay zeka oturum yanıtları artık arayüz dilinde geliyor.

## v1.87.0–v1.88.0 - İçerik keşfi + QR paylaşımı

- **İçerik keşfi (`/discover`)**: kütüphane üzerinde bir arama dizini; set
  başına indirme, yerel "İçeriğim"den ayrı olarak buraya taşındı
  ([Keşfet](features/discover.md)).
- **QR koduyla uygulama paylaşımı**: uygulamayı taranabilir bir QR koduyla
  paylaş (kopyala / PNG olarak indir / yerel paylaşım).
- **Müfredat oluşturucu** + günlük öğrenme hatırlatıcıları.
- **Korece + Endonezce arayüz** dil setine katıldı (artık 11 dil).

## v1.86.0–v1.87.0 - Yapay zeka içerik doğrulaması + `.alb` yedeği

- **Yapay zeka içerik doğrulaması**: rapor arayüzü, önbelleğe alınmış
  rapor + Markdown dışa aktarımı ve "Yapay zekâ denetimli" rozetiyle set
  genelinde kalite denetimleri
  ([Yapay zeka içerik denetimi](user-guide/ai-validation.md)).
- **Medya entegrasyonu**: "Konuyu derinleştir" adlı bir ders bölümü.
- **`.alb` ZIP yedek biçimi** tek JSON dökümünün yerini alır ve artık bir
  localStorage anlık görüntüsü de içerir
  ([Yedekleme ve geri yükleme](features/backup.md)).

## v1.70.0–v1.84.0 - Kullanıcı deneyimi, temalar ve TipTap 3

- **İlk çalıştırmada geri yükleme**: boş bir kurulum, başlangıç sürecinde
  "Mevcut yedekten geri yükle" seçeneği sunar.
- **Belgeler elden geçirildi** + bağlama duyarlı uygulama içi yardım.
- **TipTap düzenleyicisi v2 → v3'e taşındı** (tüm `@tiptap/*` yığını).
- **Özellik stratejisine dayalı erişim denetimi**: yapay zeka özellikleri
  yeniden yükleme gerekmeden etkin / devre dışı / gizli arasında geçiş
  yapar.
- Koyu temada kapsamlı kontrast iyileştirmeleri + mobil düzen
  sağlamlaştırması.

## v1.69.0 - Örnek bağlantılar + kitap önerileri

- **Teoride örnek bağlantılar:** Bir teori adımı, isteğe bağlı bir
  "Örneği görüntüle" bağlantısı taşıyabilir.
- İçerik Tarayıcısı'nda **alan başına kitap önerileri**
  ([Kitap önerileri](content-creation/books.md)).
- **Hata-Replay'inde de Enter kısayolu** ("Hatayı tekrarla").
- **Yedek düzeltmesi:** Set başlığı geri yükleme sırasında
  manifest'ten doğru okunur.

## v1.68.0 - Sonuç dışa aktarma + teori geri bağlantıları

- **Ders sonucunu dışa aktar:** "Sonucu kopyala" / "Dosya olarak
  kaydet" (yapay zeka asistanları için Markdown raporu).
- **Teori geri bağlantıları:** Bir alıştırmadan uygun teoriye atla ve
  geri dön.
- **Eşleştirme alıştırması yenilendi:** renkli çiftler + numara
  rozetleri (renk körlüğüne karşı güvenli).
- Birkaç yerde **Dark-Mode kontrastı** düzeltildi.

## v1.67.1 - Yedek geri yükleme + dağıtım kararlılığı

- Sistematik **yedek geri yükleme** düzeltmesi.
- Eski dağıtım chunk'ında otomatik yeniden yükleme.
- Subject filtre cilası (≤ 1 Subject'te gizlenir, en çok kullanılan
  önce).

## v1.65.0 - Sürdürülebilir Assessment + Enter kısayolu

- **Sürdürülebilir Assessment:** Testi yarıda bırak ve daha sonra
  kaldığın yerden devam et.
- **Enter kısayolu:** Enter, yanıtlanmış bir alıştırmayı denetler ve
  ilerler (Ayarlar → Öğrenme altında değiştirilebilir).
- Daha belirgin eşleştirme alıştırmaları + Design-Token geçişi.

## v1.64.0 - Onboarding yenilemesi

- **Yalnızca ad + konu ile hızlı başlangıç**; geri kalan varsayılanları
  alır.
- İsteğe bağlı **Onboarding yardımcısı** (ekran başına bir soru).
- **Assessment artık isteğe bağlı** ([Onboarding](user-guide/onboarding.md)).

## v1.63.0 - WCAG-AA tema ön ayarları

- **6 önerilen tema** (Catppuccin Latte/Mocha, Supabase, Graphite,
  Soft Pop, Amethyst Haze), hesaplamalı olarak AA uyumlu
  ([Tema sistemi](developer/themes.md)).
- Sistematik i18n denetimi; kullanıcı odaklı Dashboard filtresi.

## v1.62.0 - Yedek bütünlüğü + Build kökeni

- **Yedek geri yükleme**nin sertleştirilmesi (veri türü dönüşümü, FK
  sırası).
- About, "unknown" yerine gerçek Build bilgilerini gösterir.

## v1.61.0 - Düğme uyumluluğu + ders sürdürme

- Uygulama genelinde shadcn düğme uyumluluğu.
- **Duraklatılmış ders** tam olarak kaldığı adımda devam eder.
- Çapraz repo içerik doğrulaması.

---

## Dönemdeki büyük çalışma kolları

- **Birden Çok İçerik Repository'si (EXP-023):** kendi repolarını
  bağla, birden çoğunu yönet, bağlantı/QR ile paylaş, Trust
  seviyeleri, önerilen repolar, yerel değerlendirmeler
  ([Birden Çok İçerik Repository'si](features/content-repos.md)).
- **Cross-Identity içe aktarmalı eksiksiz snapshot olarak yedek**
  ([Yedekleme ve geri yükleme](features/backup.md)).

---

## İlgili sayfalar

- [İlk adımlar](user-guide/getting-started.md)
- [GitHub Releases](https://github.com/astrapi69/adaptive-learner/releases) - eksiksiz notlar
