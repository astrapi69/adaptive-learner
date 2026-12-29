<!-- Translation: AI-generated, pending native review -->

# Derslerim: oluştur, kaydet, paylaş

**Derslerim**, *sizin* oluşturduğunuz derslerdir - indirilen
içerik setleriyle aynı çevrimdışı oynanabilir biçime dönüştürülmüş.
Analiz edilmiş bir sohbetten ders oluşturabilir, iyi bir uyarlamalı
dersi tekrar oynatmak için kaydedebilir, bir dersi başkasıyla
paylaşmak üzere dışa aktarabilir ve başkalarının paylaştığı dersleri
içe aktarabilirsiniz. Bu adımlar çevrimdışı çalışır ve dersleriniz,
onları başkalarına aktaran bir özellik kullanana kadar cihazınızda
kalır: örneğin bir topluluk katkısı (pull request) ya da
"Depo olarak paylaş" özelliği dersi GitHub'a yükler, bir yapay zekâ
denetimi ise içeriğini yapay zekâ sağlayıcınıza gönderir.

**Derslerim** bölümünü **İçe aktar** sayfasında (`/import`), ders
içe aktarma ve oluşturma düğmelerinin altında bulabilirsiniz.
Derslerinizden bazıları ayrıca **Set Tarayıcısı**'nda (`/content`),
eşleşen indirilmiş içeriğin içinde görünür.

---

## Sohbet analizinden ders oluşturma

1. Bir sohbet içe aktarın ve **Analiz Edin** (bkz. *İçe Aktarma*).
2. Analiz sonucunda **Çevrimdışı Ders Olarak Kaydet**'e tıklayın.
3. Bir önizleme dersin yapısını gösterir - kaç alıştırma ve teori
   adımı olduğunu, tahmini süreyi. İsterseniz başlığı ayarlayın.
4. **Kaydet**'e tıklayın. Ders **Derslerim** altında görünür.

Ders, analizin bulduklarından oluşturulur:

- Konu, özet, alt konular, güçlü ve zayıf yönleriniz, yaygın
  hata kalıpları ve önerilen müfredattan **Teori**.
- Çıkarılan kelime hazinesinden **Alıştırmalar** - her kelimeden
  eşleştirme ve çeviriyi yazma, artı örnek cümlelerden boşluk
  doldurma ve kelime sıralama alıştırmaları.

Analiz ne kadar zenginse (özellikle örnek cümleli kelime hazinesi),
ders de o kadar zengin olur. Yeterli kelime hazinesi öğesi yoksa,
**yalnızca teori çalışma kılavuzu** ve daha fazla pratik materyali
için daha uzun bir sohbet içe aktarmanızı öneren bir ipucu alırsınız.

Oluşturulan dersler, indirilen bir ders gibi tam puanlama ile normal
ders görüntüleyicisinde oynatılır.

---

## Oynat, düzenle, sil

Her Dersim şunlara sahiptir:

- **Oynat** - ders görüntüleyicide açın.
- **Düzenle** - dersin meta verileri, kartları ve alıştırmalarıyla
  **önceden doldurulmuş ders oluşturma sihirbazını** açar. Kendi
  setlerinizden biri **birden çok ders** içeriyorsa, önce bir
  **ders seçici** hangisini düzenlemek istediğinizi sorar. Kitap
  metni dersleri doğrudan alıştırma düzenleyicisini açar; eklenmiş
  kitap bilgileri korunur. Kaydederken seçim yaparsınız:
  **Değişiklikleri kaydet** (aynı dersin üzerine yazar; değişmeyen
  kartların öğrenme ilerlemesi korunur, değişenler sıfırdan başlar)
  ya da **Kopya olarak kaydet** (yeni bir ders oluşturur, orijinal
  dokunulmadan kalır). Analiz tabanlı dersler yine temelindeki
  sohbet analizini açar. İndirilen yabancı dersler salt okunur
  kalır.
- **Sil** - kaldırın (onay ile birlikte).

---

## Uyarlamalı ders kaydetme

**Uyarlamalı bir dersi** tamamladığınızda özette **Bu dersi
kaydet?** düğmesi görünür. Kaydetmek, Derslerimden daha sonra
tekrar oynatmanız için bir anlık görüntü tutar - özellikle
yararlı çıkan bir uyarlamalı oturumda kullanışlıdır. Anlık
görüntü, uyarlamalı oluşturucu sonraki bir sürümde değişse bile
oynanabilir kalır.

---

## Dışa aktarma ve paylaşma

Her Dersim paylaşılabilir. Dışa aktarma için hesap gerekmez; topluluğa
pull request için bir GitHub hesabı gerekir. Bir GitHub token'ı pull
request'i hızlandırır ve bütün bir seti kendi deponuz olarak paylaşmak
için gereklidir:

- **Dışa aktar** - dersi tek bir `.json` dosyası olarak indirin.
- **Set olarak dışa aktar** - bir içerik seti `.zip`'i
  (manifest + dersler) indirin.
- **Toplulukla paylaş** - resmi içerik deposunda bir **pull request**
  ile sonuçlanır. Dersin JSON'u içerik ağacında doğru yola yerleşir
  ve deponun doğrulaması otomatik olarak çalışır. Pull request,
  oluştuğu andan itibaren GitHub'da herkese açık olarak görünür. Bir
  bakımcı onu inceler; kabul ederse herkes dersi indirebilir. Pull
  request iki yoldan biriyle oluşturulur:
    - **Token olmadan** - tek bir ders için uygulama, GitHub'ın dosya
      düzenleyicisini doğru yolda açar; PR başlığı ve açıklaması önceden
      doldurulmuştur. Yol, başlık ve açıklama, uygulamanın düzenleyiciyi
      açmak için kullandığı adreste yer alır; GitHub bunları düzenleyici
      açılırken, daha siz bir şey onaylamadan alır. Dersin içeriği bu
      adreste yer almaz: uygulama dosyayı indirir ve siz onun içeriğini
      düzenleyiciye yapıştırırsınız; böylece içerik GitHub'a ancak siz
      orada onayladığınızda ulaşır. Birden çok dersli bir sette
      uygulama dosyaları indirir ve GitHub'ın yükleme sayfasını açar;
      dosyaları oraya siz sürüklersiniz. Bütün bu durumlarda GitHub,
      fork'u ve pull request'i ancak siz GitHub'da onayladığınızda
      oluşturur.
    - **GitHub token'ı ile** (Ayarlar > Entegrasyonlar, bkz.
      [Ayarlar](settings.md)) - tek bir dersi uygulamadan çıkmadan
      paylaşırsınız: uygulama depoyu fork'lar, dersi commit eder, pull
      request'i açar ve ardından size bağlantısını gösterir. Birden çok
      dersli bir set yine token'sız yolu izler. GitHub token'ı
      reddederse mesaj sizi Ayarlar > Entegrasyonlar'a yönlendirir.
- **Depo olarak paylaş** - bütün seti, içerik deposu biçiminde, tek bir
  commit ile size ait bir GitHub deposuna gönderir (depo henüz yoksa
  oluşturulur). Depoyu (`owner/name`) ve dalı siz seçersiniz; depo yeni
  oluşturuluyorsa özel mi herkese açık mı olacağını da siz seçersiniz, var
  olan bir depo ise görünürlüğünü korur. Önce bir kalite denetimi çalışır:
  bir içerik deposunun denetimlerinin reddedeceği sorunlar bulursa bunları
  listeler ve düğme **Yine de dışa aktar** olur. Depo olarak paylaşmak
  için bir GitHub token'ı gerekir ve bu yalnızca uygulamanın tarayıcı
  sürümünde kullanılabilir; aksi halde düğme görünür kalır ama devre
  dışıdır, nedeni araç ipucunda yazar. Gönderilen depoyu ardından
  içerik kaynağı olarak bağlayabilirsiniz (bkz.
  [Birden Çok İçerik Repository'si](../features/content-repos.md)).

Paylaştığınız ya da dışa aktardığınız şey ders içeriğini içerir, ama
uygulamadaki öğrenme ilerlemesini ve hata geçmişini içermez. Derste ne
yazıyorsa onunla birlikte gider, kişisel olanlar da: örneğin adınız,
paylaşırken onu girer ve gösterilmesini seçerseniz (o zaman ders ve pull
request içinde yer alır) ve bir sohbet analizinden oluşturulan bir
derste analizin bulduğu her şey; bunların arasında sohbetinizden
kelimeler ve örnek cümleler, güçlü ve zayıf yönleriniz ve sık yaptığınız
hata kalıpları vardır.

---

## Ders içe aktarma

**İçe aktar** sayfasında **Ders içe aktar**'a tıklayın. Dersi yapıştırın
veya bir `.json` dersi ya da `.zip` veya `.txt` seti seçin. Uygulama
doğrulayıp bir önizleme gösterir. Derslerime eklemek için onaylayın.
Ders geçersizse bozuk bir içe aktarma yerine belirli bir neden
göreceksiniz.

Bu döngüyü kapatır: bir öğrenci bir dersi dışa aktarır, bir diğeri
içe aktarıp oynatır - tamamen çevrimdışı.

Bir sohbet yapay zekâsının yazdığı ders de aynı şekilde içe aktarılır:
yanıtın tamamını kopyalayıp yapıştırın. [Yapay zeka ile ders oluşturma](../content-creation/ai-authoring.md)
sayfasında kopyalanacak istem ve yapay zekânın yanıtından içe
aktarılmış derse kadar olan adımlar yer alır. Bunun yerine bir tablo
yapıştırırsanız uygulama **Tablo içe aktar** ile devam etmeyi önerir.
