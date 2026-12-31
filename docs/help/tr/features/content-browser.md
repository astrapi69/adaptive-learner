# İçerik Tarayıcısı

**İçerik Tarayıcısı** ("İçeriklerim"), `/content` adresindeki **İçerik
merkezinin İçeriğim sekmesidir**. Yalnızca zaten indirdiğin ders
setlerini gösterir: üstte arama alanı, altında yerel kataloğun. *Yeni*
setler bulup indirmek için **Keşfet** sekmesini kullan - bkz.
[İçerik keşfetme](discover.md). Keşfet **varsayılan sekmedir**; bu
yüzden `/content` seni katalogda karşılar. Bir şey indirdikten sonra
*İçeriğim* sekmesine geç.

Sayfa başlığında **İçeriklerim** yazar ve yanında küçük bir **bilgi
düğmesi** (ⓘ simgesi) bulunur. Tanıtım metni artık sürekli gösterilmez -
bu sekmenin ne işe yaradığını (indirdiğin içerik ve kaynakları) okumak
için bilgi düğmesine tıkla; metin geri kalan zamanda yer kaplamaz.

<!-- TODO: Ekran görüntüsü - başlık, bilgi düğmesi, görünüm geçişi ve set ağacıyla İçerik Tarayıcısı -->

---

## Arama

En üstte **tam genişlikte bir arama alanı** bulunur. Set başlıkları,
açıklamalar, alan, ders başlıkları, kartların ön ve arka yüzleri ile
etiketler üzerinde anında filtreleme yapar (geri sektirmeli, yerel
olarak önbelleğe alınmış kataloğa karşı). Arama, büyük/küçük harf ve
aksanlara karşı **toleranslıdır** ve Almanca digrafları (ae/oe/ue/ss)
tanır. Eşleşmeler, vurgulama, eşleşme sayısı ve boş durumla birlikte
katalog ağacının yerini alır. `Cmd/Ctrl + K` doğrudan arama alanına
atlar.

---

## Liste ve ızgara görünümü

Bir **görünüm geçişi**, indirdiğin setlerin nasıl gösterileceğini
değiştirir:

- **Liste** - özellikle telefonda hızlı kaydırılan, kompakt ve düz bir
  liste. **Varsayılan** budur.
- **Izgara (kutucuklar)** - daha zengin *kaynak → hedef → seviye* ağaç
  görünümü.

Seçimin **genel bir içerik görünümü tercihidir**: hem *İçeriğim* hem de
*Keşfet* sekmesinde geçerlidir ve ziyaretler arasında hatırlanır. Bunu
**Ayarlar > Genel > Görünüm** altında da ayarlayabilirsin. (Daha önce
ızgarayı seçtiysen bu seçim korunur; yalnızca yeni kullanıcılar listeyle
başlar.)

Liste görünümü, uygulama dilin için olan setleri başa koyar. Izgara
görünümü her seviyenin içinde **indirme zamanına** göre sıralar, en son
indirilen önce; böylece az önce getirdiğin şeyi kolayca bulursun.

> **Öğrenmeye devam et taşındı.** "Öğrenmeye devam et" paneli artık bu
> sekmede değil - tek yeri olan **Pano**'da bulunur. Bkz.
> [Pano](../user-guide/dashboard.md).

---

## İndirilen setleri seç ve yönet

*İçeriğim* sekmesinde indirilen setlerden **birden çoğunu seçebilir** ve
hepsini tek bir işlemle **toplu olarak silebilirsin**. Listeyi
istediğine daraltmak için, **kaynağa göre** de dahil,
**filtreleyebilirsin**.

---

## Diller ve Bilgi

Izgara görünümünde katalog iki ağaca ayrılır:

- **Diller** - *kaynak dil → hedef dil → seviye* ağacı olarak,
  uygulama dilinle başlayarak. Diğer kaynak dillerin setleri, daraltılmış
  **Diğer kaynak diller** grubundadır.
- **Bilgi** - kendi simgeleriyle dil dışı alanlar (örn.
  programlama, psikoloji).

---

## Tek bir sete doğrudan bağlantı

Her setin `/content/set/:setId` altında, katalog ağacını atlayıp o seti
doğrudan açan kendi **derin bağlantısı** vardır. Bağlantıyı açınca set
karşına gelir - her iki depolama modunda da. **Set başına paylaşımı**
mümkün kılan da budur: set düzeyindeki bir QR kod ya da paylaşım
bağlantısı yalnızca uygulamanın başlangıcını değil, belirli bir seti
gösterebilir.

Set, henüz eklemediğin önerilen bir repository'den geliyorsa sayfa seti
gösterir ve geldiği repository'nin adını verir. **Ekle ve başla**, o
repository'yi içerik kaynaklarına ekler, seti indirir ve ilk dersini
açar.

Hiçbir repository seti taşımıyorsa sayfa bir hata yerine, kataloğa dönüş
yolu olan anlaşılır bir **bulunamadı durumu** gösterir. Çevrimdışıysan
bunu da söyler: önerilen repository'ler denetlenememiştir.

---

## Kaynak rozetleri ve kaynak filtresi

Izgara görünümünde indirilen her set, nereden geldiğini gösteren bir
**kaynak rozeti** taşır; liste görünümü rozet göstermez:

- **Dahili** - uygulamaya gömülü.
- **GitHub** - bir GitHub repository'sinden.

Kendin bağladığın bir repository'den gelen set, o repository'ye ne kadar
güvenildiğini de gösterir: **Resmî** (küratörlü öneri listesinden),
**Özel**, **Doğrulandı** ya da **Doğrulanmamış**. Anlamları için
[Yapay zekâ içerik denetimi](../user-guide/ai-validation.md) sayfasına
bak.

Bir **kaynak filtresi**, gerektiğinde yalnızca belirli bir kaynaktan
gelen setleri gösterir. Daha fazlası için
[Birden Çok İçerik Repository'si](content-repos.md).

---

## Davet koduyla paylaşma

**Özel bir içerik repository'n** varsa ve onun için bir repo token'ı
ayarladıysan, o repoya erişimi paylaşan bir **davet kodu** (QR kodu ve
bağlantıyla) oluşturabilirsin. Bir öğrenen, repository'yi kendi
kaynaklarına eklemek için **davet kodunu kullanır**. Bkz.
[Birden Çok İçerik Repository'si](content-repos.md).

---

## Kitap önerileri

Katalog bir alan için önerilen kitaplar tutuyorsa (`books.yaml`),
İçerik Tarayıcısı bunları ilgili alana ait **ileri okuma** olarak
gösterir. Bu, her iki depolama modunda da çalışır ve bir arka uca
ihtiyaç duymaz. Format ve bakım:
[Kitap önerileri](../content-creation/books.md).

---

## Konu filtresi

Öğrenme projelerine konu atadıysan, **Pano** yalnızca **kendi**
konularını listeleyen bir konu filtresi gösterir (hiç yoksa gizlidir);
**en sık kullanılan** önce gelir ve beşten fazla girdide kategoriye göre
gruplanır.

---

## Derslerim (artık İçe aktar sekmesinde)

Kendin oluşturduğun ya da içe aktardığın dersler, içe aktarma/oluşturma
**eylem düğmeleriyle** birlikte İçerik merkezinin **İçe aktar
sekmesine** taşındı. Orada sohbet içe aktarmanın yanında, "kendi
içeriğini getir" için tek bir yerde dururlar; oynama, düzenleme, silme,
dışa aktarma ve paylaşma eylemleri aynıdır. *İçeriğim* sekmesi
indirilen setlerin ağacını korur (kendi derslerin eşleşen yayımlanmış
düğümün içine katlanır ve bir "(+N kendi)" sayısı gösterilir). Dersleri
nasıl içe aktaracağın, bir sohbet yapay zekasının senin için yazdıkları
dahil, örneklerle [Ders içe aktarma](../content-creation/importing.md)
altında gösterilir. Kendi derslerini nasıl oluşturacağın
[Ders oluşturma](../content-creation/overview.md) altında anlatılır.

---

## İlgili sayfalar

- [Dersler ve tekrarlar](../user-guide/lessons.md) - ders akışı
- [Birden Çok İçerik Repository'si](content-repos.md) - kaynakları bağlama ve yönetme
- [Derslerim](../user-guide/my-lessons.md)
