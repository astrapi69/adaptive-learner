# Yedekleme ve geri yükleme

Adaptive Learner, tüm öğrenme durumunu tek bir dosyaya yedekleyebilir
ve başka bir cihazda, yeni bir kurulumda ya da bir tarayıcı
değişikliğinden sonra geri yükleyebilir. Her şeyi **Ayarlar >
Veri** altında bulursun.

<!-- TODO: Ekran görüntüsü - Ayarlar > Veri, "Yedek oluştur" ve "Geri yükle" düğmeleriyle -->

---

## Yedekte ne var

Bir yedek, **eksiksiz bir snapshot'tır**: tüm veri tabloları
(öğrenme projeleri, oturumlar, ders ilerlemesi, öğe düzeyinde
hatalar, XP/Streak/Badge ile gamification, görevler, Anki kartları,
notlar ve daha fazlası), **kendi ve indirdiğin içerik setlerin** ve
bir **localStorage snapshot'ı** (katkıların, özel öğrenme yolların ve
yerel tercihlerin).

### İndirilen setler: eksiksiz veya referans olarak

Kendi setlerin yedeğe her zaman eksiksiz girer. İndirdiğin bir set,
kaynağı yedek alınırken yanıt veriyor ve seti hâlâ sunuyorsa **referans**
olarak (kaynağı, adı ve sürümü) girer; yedek geri yüklenirken set yeniden
indirilir. İndirilen diğer her set eksiksiz girer: kaynağının artık
sunmadığı set ve kaynağı yanıt vermeyen set, örneğin çevrimdışı olduğun
için. Dosya küçük kalır ve yeniden indirilemeyecek hiçbir şey eksik olmaz.

İndirilen tüm setleri yedeğe eksiksiz koymak istersen, örneğin internet
bağlantısı olmayan bir cihaza geçmeden önce, yedeği oluşturmadan önce
**İndirilen içeriği dahil et** seçeneğini aç.

**Bunlar da dahil:** bağlı içerik repository'leri, kullanılan
davetler ve Öğrenme deposunun açık olup olmadığı.
Tarayıcı modunda yapay zekâ içerik denetimlerinin sonuçları da yedeğe
girer, böylece "Yapay zekâ denetimli" rozeti korunur.

**Dahil olmayanlar** arasında örneğin şunlar var:

- özel bir repository'nin erişim token'ı (geri yüklemeden sonra yeniden
  gir);
- cihaza ait olan Öğrenme deposu klasörü;
- sunucu modunda, ders ilerlemesi ve ses kayıtlarından çevrimdışıyken
  oluşup henüz sunucuya ulaşmamış olanlar;
- önbellekteki arama dizinleri ve medya listeleri, otomatik yedeğin
  sayacı ve LAN eşitlemesinin konumu.

Buna karşılık, otomatik yedeğin açık olup olmadığını belirten ayar
yedeğe girer. Sunucu modunda uygulama, çevrimdışıyken oluşanları bu
tarayıcıda tutar: ders ilerlemesi ve ses kayıtlarındaki en fazla 50
değişiklik; daha fazlası birikirse en eskileri silinir. Uygulama
açıkken bağlantı geri geldiğinde ya da bağlantıyla yapılan bir sonraki
başlatmada bunları kendiliğinden aktarır. Çevrimdışıyken oluşanlardan
yedeğe yalnızca sunucuya zaten ulaşmış olanlar girer; bu yüzden sunucu
modunda yedeği ancak uygulama çevrimdışı öğrenmenin ardından yeniden
bağlantıyla çalışıp değişiklikleri aktarabildikten sonra oluştur, daha
önce değil.

Dışa aktarmadan önce uygulama, kaydetmeden önce neyin yedekleneceğini
görmen için bölüm başına veri kümesi sayılarıyla bir **"Yedeğiniz
şunları içeriyor:"** önizlemesi gösterir.

---

## Yedek oluşturma

1. **Ayarlar > Veri**'yi aç.
2. Yedeğin indirilen tüm setleri eksiksiz taşıması gerekiyorsa
   **İndirilen içeriği dahil et** seçeneğini aç (varsayılan olarak
   kapalıdır, yukarıya bak).
3. **Yedek oluştur**'a bas.
4. Yalnızca tarayıcı modunda, File System Access API üzerinden
   doğrudan bir kayıt konumu seçebilirsin ("Diske kaydet"); tarayıcı
   bunu desteklemiyorsa uygulama dosyayı bunun yerine indirir.

**Otomatik yedek:** Yerel modda uygulama kendiliğinden anlık görüntüler
oluşturur: her 10 oturumda ya da her 7 günde bir, hangisi önce gelirse.
En yeni üç tanesini tutar. Varsayılan olarak açıktır ve kapatabilirsin.
İndirilmiş bir yedeğin yerini tutmaz.

---

## Geri yükleme

1. **Ayarlar > Veri > Geri yükle**.
2. Yedek dosyasını seç.
3. Uygulama her tabloyu içe aktarır ve neyin yüklendiğini tam olarak
   görmen için **tablo başına bir özete** (eklendi / güncellendi /
   atlandı) yukarı kaydırır.

İçe aktarmada bir şey ters giderse, kendiliğinden kaybolmayan
**kalıcı bir hata uyarısı** (Toast) görünür - böylece hiçbir hatayı
gözden kaçırmazsın. Geliştirici modunda (Ayarlar > Tanılama ve destek), mesaj bir
GitHub Issue için teknik ayrıntıları içerir.

Yedek, indirilen setleri referans olarak içeriyorsa geri yükleme önce
biter, ardından uygulama cihaz çevrimiçi olduğu sürece bu setleri
indirir. Bu cihazda zaten olan bir set yeniden indirilmez. Bir uyarı,
indirilemeyen setleri belirtir; çevrimiçi olduğunda bunları sonra indir.
Bir referans setin güncel sürümünü getirir, yedeklenen sürümü değil;
ilerlemen, setin bir güncellemesinden sonraki gibi korunur.

Bir setin güncel sürümü ilerleme kaydettiğin alıştırmaları
değiştiriyorsa set indirilmez: onu İçeriğim'de indir; uygulama orada
neyin değişeceğini gösterir ve hâlâ eşleşenleri aktarmayı önerir.
Kaynağı bu cihazda bağlı olmayan bir set, kaynağıyla birlikte
belirtilir; kaynağı **Ayarlar > Veri > İçerik depoları** altında bağla.

Aynı ders hem bu cihazda hem yedekte varsa ikisi birleştirilir:
Tamamlanmış bir ders, bu tamamlamadan sonra yeniden
başlatılmadıysa tamamlanmış olarak kalır. Devam eden iki dersten
daha ileri gitmiş olan korunur. İki tarafın denemeleri, en iyi
sonucu ve deneme geçmişi korunur.

### Birleştir veya sıfırla

Dosyayı seçtikten sonra uygulama yedeğin nasıl uygulanacağını sorar:

- **Birleştir** önceden seçilidir. Bu cihazda eksik olanı ekler ve hiçbir
  şeyi silmez. Yedekten sonra sildiğin şey geri gelir.
- **Yedeğe sıfırla** bu cihazı tam olarak yedekteki duruma getirir:
  ilerlemen, kendi derslerin ve indirdiğin setler. Yedekten beri eklenen
  veya değiştirilen her şey kaldırılır ve geri getirilemez. Herhangi bir
  şey olmadan önce bir iletişim kutusu onay ister.

Onay penceresi önce şimdiki durumun bir yedeğini oluşturmayı önerir.
Sıfırlamanın kaldırdığı bir şeyi geri isteyebileceksen bu yedeği al.

Sıfırlama şunlara dokunmaz: yapay zeka anahtarların, bu cihazdaki diğer
öğrenme profilleri ve tüm profillerin paylaştığı listeler (konular, rozet
kataloğu).

Setleri bir cihazdaki tüm profiller paylaşır; bu yüzden sıfırlama onları
her profil için değiştirir. Yedeğin işaret ettiği indirilmiş bir set,
cihazda zaten varsa silinmez; böylece yeniden indirilmesi gerekmez.

Sıfırlama ya tamamen yapılır ya da hiç yapılmaz. Yedek tümüyle
uygulanamıyorsa hiçbir şey değiştirilmez ve uygulama bunu söyler.

Başka bir profile ait yedek yalnızca birleştirilebilir: sıfırlama, etkin
profilindeki her şeyi diğer profilin verileriyle değiştirirdi.

Yalnızca bu tarayıcıda tutulan değerler, örneğin görünüm ayarları,
birleştirmedeki gibi uygulanır: yedekte olan seninkinin yerini alır,
yedekte olmayan kalır.

Yedekten sonra değiştirdiğin bir ayar yedekteki değere döner: geri yükleme
kaydedilen durumu geri getirir. İki şey asla üzerine yazılmaz: bu cihazın
oturum açtığı profil ile cihazın kendi tanılama günlüğü ve tanılama anahtarı.
Yedek, dosyadan okunabilsin diye tanılama günlüğünü de taşır, ancak geri
yükleme, geri yükleyen cihazın günlüğüne dokunmaz. **Ayarlar → Veri → Veri
dışa aktarımı** altındaki tek tıkla tam yedek, **Yedek oluştur** altındaki
yedekle, **İndirilen içeriği dahil et** kapalıyken, aynı içeriği taşır.

---

## Cross-Identity içe aktarma

Aynı cihazda aynı kullanıcı olmana **gerek yoktur**.

- **Boş bir cihazda** yedeği en iyisi hemen başlangıçta içe aktarırsın
  (bkz. "İlk girişte yedek"). Uygulama o zaman yedekteki profili devralır.
- **Daha önce profil oluşturduğun bir cihazda** yedeği Ayarlar > Veri
  üzerinden içe aktarabilirsin. Yedek başka bir profile aitse, onay
  penceresi bunu içe aktarmadan önce söyler. Yedekteki ilerleme o zaman
  **aktif profiline** atanır ve seninkiyle birleştirilir: ders ilerlemesi,
  hatalar, turlar, ses kayıtları, projeler ve geçmiş eklenir, kendi
  ilerlemen korunur. XP, Streak ve ayarlar yedekten alınır. Aktif profilin
  aktif kalır; ikinci bir profil oluşturulmaz.

---

## İlk girişte yedek

Uygulama boş olduğu sürece, örneğin bir cihazdaki ilk başlatmada,
karşılama sayfası **Mevcut yedekten geri yükle** seçeneğini sunar.
Böylece bir cihaz veya tarayıcı değişikliğinden sonra öğrenme akışına
hemen geri dönersin.

---

## Her iki depolama modu

Yedekleme ve geri yükleme **her iki** depolama modunda da çalışır -
sunucu (API) ve yalnızca tarayıcı (Dexie/IndexedDB). Yedek bir
**`.alb` dosyasıdır** - veri tablolarını, localStorage anlık
görüntüsünü, eksiksiz taşıdığı içerik setlerini ve diğerlerine
referansları bir araya getiren bir ZIP arşivi.
`.alb` dosyaları Ayarlar > Veri altında ve boş bir uygulamanın
karşılama sayfasında kabul edilir. Tek bir JSON dosyasından oluşan
eski yedekler de sorunsuz içe aktarılır, indirilen tüm setleri eksiksiz
taşıyan eski yedekler de.

Uygulamanın daha yeni bir sürümünden gelen bir yedek, bu sürümün
tanıdığı her şeyle geri yüklenir ve ardından bir bildirim nelerin
atlandığını söyler. Biçimi çok yeni olduğu ya da sürümü
okunamadığı için bu sürümün okuyamadığı bir yedek içe aktarılmaz
ve bir mesaj nedenini açıklar.

!!! note "Gizlilik"
    Yedek tamamen senin elinde kalır. Yalnızca koyduğun yere
    kaydedilir - hiçbir şey bir sunucuya gönderilmez.

---

## İlgili sayfalar

- [Ayarlar](../user-guide/settings.md) - tüm veri eylemlerine genel bakış
- [Birden Çok İçerik Repository'si](content-repos.md) - bağlı repolar ve kullanılan davetler yedekle birlikte taşınır
