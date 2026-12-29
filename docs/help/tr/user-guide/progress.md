<!-- Translation: AI-generated, pending native review -->

# İlerleme

İlerleme sayfası, öğrenme verilerinizin ayrıntılı görünümüdür ve üç
sekmeye ayrılır:

- **Genel bakış** - yapay zeka ile yaptığınız oturumlar: grafikler ve
  oturum geçmişi.
- **İstatistikler** - dersleriniz ve tekrarlarınız: süre, doğruluk,
  zayıf noktalar.
- **Yollarım** - müfredatlarınız, bkz. [Müfredat](curriculum.md).

## Genel bakış: oturumlarınız

Bu sekme dersleri değil, yapay zeka ile yapılan öğrenme oturumlarını
gösterir. Henüz bir oturumu bitirmediyseniz bölümleri boştur.

1. **Zaman içinde anlayış ve stres** - her oturumun sonunda verdiğiniz
   iki puanın çizgi grafiği.
2. **Yöntem dağılımı** - yöntem başına oturum sayısını gösteren çubuk
   grafik.
3. **YZ adım değerlendirmesi** - bir sonraki bölüme bakın.
4. **Oturum geçmişi** - bitirilen her oturum için bir satır, en yenisi
   önde: tarih, yöntem, anlayış, stres ve süre. Oturum notunuz satırın
   altında, yazdığınız biçimlendirmeyle durur.

Bunların altındaki **Çalışma materyalleri (NotebookLM uyumlu)** bölümü,
oturumlarınızdan çalışma soruları ve bir çalışma kılavuzu hazırlar ve
bunları NotebookLM için paketler.

### YZ adım değerlendirmesi

Oturum sırasında yapay zeka, cevaplarınızdan sonra bir sonraki adıma
hazır olup olmadığınızı değerlendirir. Bu bölüm bunu özetler:

- **Ortalama YZ güveni** - yapay zekanın kendi değerlendirmesinden ne
  kadar emin olduğu.
- **YZ'nin 'henüz hazır değil' dediği kez sayısı** - aynı adımda ne
  sıklıkla kaldığınız. Materyal yoğunsa bu normaldir.
- **Adım ilerlemeleri** - ne sıklıkla ilerlediğiniz.
- **Geri geçişler** - yapay zekanın sizi ne sıklıkla bir adım geri
  götürdüğü. Yalnızca böyle bir şey olduysa gösterilir.
- **En çok zaman harcanan** - en çok zaman harcadığınız adım. 3. adımda
  (Hata) çok zaman, materyalin çok sayıda tuzak içerdiği anlamına
  gelebilir; 1. adımda (Girdi) çok zaman ise yoğun materyali yavaş
  okuduğunuz anlamına.

## İstatistikler: dersleriniz ve tekrarlarınız

En üstte **Öğrenme süresi**, **Tamamlanan dersler**, **Ortalama
doğruluk** ve **Güncel seri** bulunur. Bunların altında:

- **Zamanı gelen tekrarlarda hatırlanan** - bir sonraki bölüme bakın.
- **Geliştirilecek alanlar** - en sık yanlış yaptıklarınız, son
  cevabınızla birlikte. **Alıştırma yap**, o setin tekrarını açar.
- **Etkinlik (son 90 gün)** - her gün kaç ders tamamladığınız.
- **Dil çiftine göre ilerleme** - indirdiğiniz setlerin ne kadarını
  tamamladığınız, dil çifti ve seviye başına.

### Zamanı gelen tekrarlarda hatırlanan

Bu kart, tekrar zamanı geldiğinde bir şeyi hâlâ bilip bilmediğinizi
gösterir:

- **Zamanı gelen tekrarlarda hatırlanan** - zamanı gelen cevaplardan
  ipucu olmadan doğru olanların payı, örneğin "Zamanı gelen 24 cevaptan
  18 tanesi ipucu olmadan doğru".
- **Öğrenme saati başına hatırlanan cevap** - aynı cevapların, derslerde
  ve tekrarlarda geçirdiğiniz süreye bölümü. Öğrenmenin yalnızca ne kadar
  sürdüğünü değil, size ne kazandırdığını gösterir.

Zamanı gelmiş bir tekrara verilen her cevap sayılır, bir hatadan sonraki
de. Zamanı gelmiş ilk tekrar cevaplanana kadar kart, önceki
cevaplarınızdan bir yaklaşık değer gösterir ya da henüz bir değer
olmadığını söyler. Sayının altındaki not, ikisinden hangisini gördüğünüzü
belirtir.

## Dışa aktarmalar

Ayarlar > Veri > Yedekleme ve dışa aktarma > Dışa aktar üzerinden
üç dışa aktarma türü; depolama
modları arasında tümü aynı biçimde:

- **İlerleme raporu (tüm yolculuk)** - yöntem profiliniz, ortalamaları,
  yöntem dağılımı ve yöntem değişiklikleriyle projeleriniz ve son
  oturumlar; Markdown veya PDF olarak.
- **Oturum detayı** - tek bir oturumun dökümü + derecelendirme +
  adım değerlendirmeleri.
- **Müfredat özeti** - tek bir müfredatın konu ağacı +
  ders özetleri.

Raporlar, uygulamanın sunduğu dillerden hangisi olursa olsun arayüz
dilinde yazılır.

PDF, tarayıcınızın yazdırma penceresini açar; orada "PDF olarak
kaydet"i seçin.

## Gizlilik hatırlatması

Yerel modda İlerleme sayfası IndexedDB'den okur ve bu tarayıcıda
kalıcı hale getirdiğinizi gösterir. Sunucu modunda FastAPI arka
ucunun SQLite veritabanından okur. Her iki durumda da buradaki
hiçbir şey üçüncü taraf bir analitik hizmetine gönderilmez.
