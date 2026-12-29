# Birden Çok İçerik Repository'si

Dersler **İçerik Repository'lerinden** gelir - yapılandırılmış ders
setlerini bir araya getiren herkese açık GitHub repolarından. Resmî
katalogla sınırlı değilsin: Adaptive Learner aynı anda birden çok
Repository yükleyebilir, kendi Repository'lerini bağlayabilir ve
küratörlü olanları önerebilir (EXP-023).

<!-- TODO: Ekran görüntüsü - Ayarlar > Veri > İçerik depoları bölümü; resmî repo + bir kendi repo -->

---

## Resmî Repository

Resmî repo
[`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
her zaman yüklüdür ve kaldırılamaz. Bakımı yapılan standart kataloğu
(dil kursları, Python temelleri, psikoloji ve daha fazlası) sunar.
**İçeriğim** sekmesinin Izgara görünümünde buradan gelen setler
**GitHub** kaynak rozetini taşır.

Ayrıca bir dizi ders doğrudan uygulamaya **gömülüdür** (Bundled),
böylece herkese açık GitHub Pages sayfası ağ bağlantısı olmadan da
hemen içerik gösterir. Bir set hem gömülü olarak hem de resmî repoda
varsa, daha yüksek sürüm kazanır; eşitlik durumunda GitHub varyantı
tercih edilir.

---

## Kendi Repository'ni bağlama

**Ayarlar > Veri > İçerik depoları** altında bir GitHub
repo URL'si eklersin. Uygulama repoyu otomatik denetler (aşağıdaki
*Trust seviyeleri*'ne bakın), ders kataloğunu senkronize eder ve
resmî içerikle aynı önbelleğe yerel olarak depolar (sunucu modunda
dosya sistemi, yalnızca tarayıcı modunda IndexedDB).

- **Manuel ve otomatik senkronizasyon.** İstediğin zaman "Şimdi
  eşitle" düğmesine basabilirsin; ayrıca uygulamayı çevrimiçi açtığında
  ve son eşitlemesi 24 saatten eskiyse her repo kendiliğinden
  güncellenir.
- **Güven rozeti.** **İçeriğim** sekmesinin Izgara görünümünde reponun
  setleri, ona ne kadar güvenildiğini gösteren bir rozet taşır (aşağıdaki
  *Trust seviyeleri*'ne bak).

---

## Birden çok Repository'yi yönetme

İstediğin kadar repo bağlayabilirsin. **Ayarlar > Veri** altındaki
listede onları şöyle yapabilirsin:

- Repo URL'si üzerinden **ekleme**,
- **Kaldırma** (resmî repo korumalı kalır),
- **Yukarı taşı** ve **Aşağı taşı** ile **yeniden sıralama** - sıra
  **önceliği** belirler. Kendi repolarından ikisi aynı seti taşıyorsa,
  tarayıcı sürümünde daha altta olan kazanır ve kendi repon her zaman
  resmî repodan önce gelir. Kendi arka ucu olan masaüstü uygulamasında
  daha yüksek set sürümü kazanır ve sıra yalnızca eşitlikte önemlidir.

Yalnızca bir bağlı repoya sahip eski kurulumlar, otomatik olarak yeni
liste gösterimine aktarılır.

---

## Repository'leri paylaşma

Bir repoyu **derin bağlantı** ve **QR kod** ile paylaşabilirsin.
`/add-repo?...` biçimindeki bir bağlantı, alıcıda doğrudan URL'si
önceden doldurulmuş "Depo ekle" iletişim kutusunu açar; QR kod
aynısını akıllı telefonda yapar. Böylece bir kursu, manuel yazma
gerekmeden öğrenme grubunla paylaşırsın.

Tek bir seti, yanındaki **Paylaş** düğmesiyle paylaşırsın. Resmi
repository'den ya da önerilen bir repository'den gelen bir set,
`/content/set/<id>` biçiminde kısa bir bağlantı alır. Bu bağlantı
seti doğrudan açar; set, alıcının henüz eklemediği bir repository'den
geliyorsa uygulama onu eklemeyi önerir. Bağlantı, set kimliğini
koruduğu sürece geçerli kalır. Diğer her set, önce repository'sini
ekleyen bir `/add-repo` bağlantısı alır.

<!-- TODO: Ekran görüntüsü - QR kodlu paylaşma iletişim kutusu -->

---

## Trust seviyeleri

Bağlı her repo, her senkronizasyonda yeniden çalışan **otomatik bir
teknik doğrulamadan** geçer. Bundan bir Trust seviyesi doğar:

| Seviye | Anlamı |
|---|---|
| **0** | Henüz doğrulanmadı ya da denetim başarısız oldu. |
| **1** | Teknik olarak geçerli: en az bir ders, çalıştırılabilir içerik yok. |
| **3** | **Resmi olarak önerilen** - küratörlü öneri listesinden. |

Doğrulama tamamen tekniktir (yapı + güvenlik). İçeriğe/topluluğa
dayalı bir değerlendirme (Trust 2), ortak bir arka uç hizmeti
gerektirir ve şu anda ertelenmiştir.

---

## Önerilen Repository'ler

Resmî repo küratörlü bir liste (`recommended-repos.json`) tutar.
**Ayarlar > Veri** altında buradan, önerilen Repository'leri **tek
tıkla** eklediğin bir keşfetme bölümü bulunur. Bunlar **Resmî**
(Trust 3) rozetiyle görünür.

---

## Kendi Repository'ni kaydetme

**Ayarlar > Veri > Kaynaklar** altında **Deponuzu kaydedin**, kendi
içerik Repository'ni Repository'ler arası aramanın okuduğu resmî dizin
(`recommended-repos.json`) için önerir.

1. Bağlı Repository'lerinden birini seç ya da GitHub URL'sini ve dalını
   gir; sonra ona bir başlık ve istersen tek satırlık bir açıklama ver.
2. **Gönderimi hazırla**: uygulama Repository'nin güncel commit'ini
   bulur, bir Repository bağlarken yapılan teknik denetimin aynısını
   çalıştırır, dil çiftlerini Repository'nin `search-index.json`
   dosyasından okur ve hazır dizin girdisini gösterir. Bir durum
   göstergesi girdinin *Yerel olarak doğrulandı* mı yoksa *Beklemede;
   CI doğrulayacak* mı olduğunu söyler.
3. Girdiyi iki yoldan biriyle gönder:
    - **Girişi kopyala** ve **Önermek için dizini aç**: GitHub dizin
      dosyasını düzenleme için açar; girdiyi diziye yapıştır ve
      "Propose changes" seç. GitHub fork'u senin için oluşturur. Token
      gerekmez.
    - **Çekme isteği oluştur**: bir GitHub token'ı ile (Ayarlar >
      Entegrasyonlar) uygulama pull request'i kendisi açar ve sana
      bağlantısını gösterir. Bu yalnızca uygulamanın tarayıcı
      sürümünde vardır; masaüstü uygulamasında düğme görünür kalır ama
      devre dışıdır.

Pull request, oluştuğu andan itibaren GitHub'da herkese açık olarak
görünür. Bir bakımcı onu inceler; dizinin CI'ı sabitlenen commit'i
başarıyla doğrulamışsa ve girdi uygunsa birleştirir.

---

## Yerel değerlendirmeler

Her repoya yerel olarak **yıldız** verebilirsin. Bu değerlendirme
tamamen özeldir ve yalnızca cihazında saklanır - kendi kaynaklarını
düzenlemene yardımcı olur. Topluluk genelindeki değerlendirmeler de
ortak bir arka uç hizmeti gerektirir ve ertelenmiştir.

---

## Özel ve Coach Repository'leri

Bir repo özel olabilir (örneğin bir öğretmenden). Bunun için repo
başına bir **kişisel erişim token'ı** kaydedersin. Token yerel olarak
(localStorage) tutulur ve ayarları paylaşırken yanlışlıkla birlikte
verilmemesi için bilinçli olarak dışa aktarılabilir yapılandırmanın
**parçası değildir**.

---

## İlgili sayfalar

- [İçerik Tarayıcısı](content-browser.md) - set bulma, filtreleme, indirme
- [Ders oluşturma](../content-creation/overview.md) - kendi içeriklerini katkıla
- [Yedekleme ve geri yükleme](backup.md) - bağlı repolar ve kullanılan davetler yedekle birlikte taşınır
