<!-- Translation: AI-generated, pending native review -->

# Pano

Pano ana merkezinizdir. Üç sekmeye ayrılmıştır:

- **Genel Bakış** - nerede kaldığınız ve sırada ne olduğu.
- **Etkinlik** - öğrenme geçmişiniz ve analizler.
- **Görevler** - bugünün görevleri ve rozetleriniz.

Genel Bakış varsayılan sekmedir. Etkin sekme adresin bir parçasıdır
(`?tab=activity`, `?tab=missions`); böylece bir yer imi ya da yeniden
yükleme aynı sekmeyi yeniden açar. Sekmelerin altında her sekmede
görünür kalan **Hızlı işlemler** alanı bulunur.

## Genel Bakış

Genel Bakış sekmesi "nerede kalmıştım, şimdi ne yapayım?" sorusunu
yanıtlar. Gösterecek bir şeyi olmayan kartlar gizli kalır; bu yüzden
yeni başlayan biri kısa bir sayfa görür.

- **Öğrenmeye devam et** - son zamanlarda çalıştığınız en fazla üç set,
  en yenisi önce. Her satır tek bir eylem sunar: bir dersi durduğunuz
  adımdan sürdürmek, biten bir dersten sonra sıradaki dersi açmak ya da
  zamanı gelmiş tekrar kartlarını açmak. Tamamen bitirilmiş bir set
  tamamlandı olarak işaretlenir ve hâlâ yapılacak bir şeyi olan
  satırların altında yer alır. Yakın zamanda etkinlik yoksa kart kısa
  bir boş durum gösterir.
- **Yapay zeka yardımını etkinleştir (isteğe bağlı)** - kendi yapay zeka
  sağlayıcınızı bağlamanız için bir davet. Yalnızca yapılandırılmış bir
  API anahtarı yokken görünür ve **Daha sonra** onu kalıcı olarak
  gizler.
- **Tekrar için** - tekrar zamanı gelen öğelerin sayısı ve bunlardan
  kaçının geciktiği; **Tekrar oturumu aç** ve **Hızlı tekrar** ile
  birlikte. Tekrar zamanı gelen bir şey yokken gizlidir.
- **XP & Seviye** - seviyeniz, toplam XP'niz ve sonraki seviyeye giden
  ilerleme çubuğu. İlk XP'nizden önce sizden bir oturum tamamlamanızı
  ister.
- **Seri** - güncel seriniz, en uzun seriniz ve kullanabileceğiniz
  dondurmalar.
- **Arcade** - bilet bakiyenizle birlikte arcade'in girişi. Kart oyun
  moduna aittir: oyun modu kapalıyken görünmez; oyun modu açık, arcade
  anahtarı kapalıyken hangi anahtarın kapalı olduğunu açıklar ve
  ayarlara bağlantı verir.
- **Öğrenmeye devam et** (duraklatılmış dersler) - duraklattığınız
  dersler, en son duraklatılan önce. Birini açtığınızda sürdürmek mi
  yoksa baştan başlamak mı istediğiniz sorulur; başlanmış bir sınav
  baştan başlar ve uygulama size nedenini söyler. Duraklatılmış ders
  yokken gizlidir.
- **Odak alanları** - derslerde yaptığınız hataların analizi: zorlandığınız
  alanlar, hata sayıları, ustalık ilerlemesi ve **Uyarlanabilir derse
  başla**. Analiz edilecek hata yokken gizlidir.
- **Favorilerin** - yer imine en son eklediğiniz dersler. Açmak için
  birine tıklayın ya da X ile yer imini kaldırın. Henüz favoriniz yoksa
  bir dersteki yıldıza dokunmanızı söyler.

## Etkinlik

Etkinlik sekmesi geçmişinizi ve analiz grafiklerini bir araya getirir.

- **Tekrar için** - Genel Bakış sekmesindekiyle aynı tekrar kartı.
- **Seri** - önceki haftaya göre eğilimi gösteren yedi günlük bir
  etkinlik şeridi, ardından etkinlik ısı haritası: pazartesiden pazara
  haftalık sütunlarda bir yıllık günler, o gün kaç oturum yaptığınıza
  göre renklendirilmiş. Isı haritası içinde bulunulan haftada açılır.
- **Öğrenme profili** - değerlendirmeden gelen altı yöntemli
  profilinizin radar grafiği ve en güçlü yönteminizi belirten bir satır.
  Tamamlanmış bir değerlendirme yoksa kart **Öğrenme profiline devam
  et** (yarıda bıraktıysanız) ya da **Öğrenme profili oluştur** sunar.
- **Oturumlar** - oturumlar, dakikalar, güncel seri, ortalama anlama ve
  ortalama stres için kutucuklar.
- **İlerleme** - en son oturumlarınızdaki **anlama** ve **stres**
  puanlarınızın iki çizgili grafiği, en eskisi solda.
- **Yöntem dağılımı** - yöntem başına bir çubuk; o yöntemi kullanan
  oturumların sayısı ve payıyla, en çok kullanılan yöntem önce.
- **Araç önerileri** - profilinize uyan dış araçlar, her biri arayüz
  dilinizde kısa bir "neden" açıklamasıyla.
- **Aralıklı pratik** - yöntem başına "sırada bu var" kartları; o
  yöntemi en son ne kadar önce çalıştığınıza göre belirlenir (ilk
  pratik, tazeleme, tekrar, pratik, koruma). Bir kartı kapatmak onu
  günün geri kalanında gizler.
- **Son oturumlar** - yöntem, anlama, stres ve süreyle birlikte son
  oturumlarınız. Bir satıra tıklamak İlerleme sayfasını açar.
- **Öğrenme deposu** - bu projenin ilerlemesinin, notlarının ve yol
  haritasının sürümlenmiş anlık görüntüsüne bir bağlantı.

İlerleme grafiğinde neye bakmalı: istediğiniz şey yükselen bir anlama
çizgisidir. Stres yükselirken düz kalan bir anlama çizgisi, yöntem
değiştirme mekanizmasının beklediği sinyaldir; sizi yöntem değiştirmeye
teşvik eder.

## Görevler

- **Bugünün görevleri** - ilerlemeleri ve XP ödülleriyle günlük
  görevler. Her gün yeni görevler gelir. Görevleri Ayarlar > Öğrenme
  altında kapatabilir, sayılarını ve zorluk karışımını
  belirleyebilirsiniz; görevler kapalıyken kart görünmez.
- **Rozetler** - kaç rozet kazandığınız, en son kazandıklarınız ve bir
  sonraki rozete bir işaret. **Tüm rozetleri gör** tam galeriyi açar.
  Rozetler İlk Adımlar, Süreklilik, Yöntem Kâşifi, Derinlik ve Çok Dilli
  kategorilerine ayrılır; kazanılanlar renklidir, kilitliler gri kalır.

## XP, seviye ve seri

- **Seviyeler** giderek dikleşen bir eğriyi izler:
  `threshold(n) = 50 * n * (n - 1)`; yani 1-5 arası seviyeler 0 / 100 /
  300 / 600 / 1000 XP'de başlar.
- **Oturum XP'si** - tamamlanan her oturum için 50 temel XP, ayrıca
  tamamlanan her döngü için bir bonus ve bir yöntemle ilk kez oturum
  bitirdiğinizde bir bonus. Günlük seri çarpanı her seri günü için %25
  ekler, üst sınır 7 gündür (2,75x).
- **Seri dondurmaları** - her 7 seri gününde bir dondurma kazanırsınız ve
  en fazla 3 tane tutabilirsiniz. Dondurma, kaçırılan bir günde serinizi
  sıfırlamak yerine duraklatır.
- **Hafta sonu modu** - hafta sonu modu açıkken (Ayarlar > Öğrenme)
  cumartesi ve pazar günleri serinizi bozmaz.

## Hızlı işlemler

Sekmelerin altında, her sekmede:

- **Yeni bir oturum başlat** - Oturum sayfasını açar. Düğme, oturumun
  öğrenme profilinizden hangi yöntemle başlayacağını gösterir. Tarayıcı
  modunda yapay zeka anahtarı yoksa düğme devre dışıdır.
- **Telaffuz alıştırması** - yalnızca Diller konusuna sahip projelerde.
- **Ders oluştur** - içerik alanında ders oluşturmayı açar.
- **Öğrenme yolu** - öğrenme yolunuzu açar.
