# Set tamamlama incelemesi

Eskiden, bir setteki her dersi bitirmek bir kupa kartıyla ("N dersin
tamamı bitti") sonuçlanırdı ve başka hiçbir şey olmazdı, oysa uygulama her
alıştırma için hata sayısını, seriyi, ustalık bayrağını ve kendi
yanlış cevabınızı zaten kaydediyordu. **Set tamamlama incelemesi**,
eksik olan resimdir: yeni bitirdiğiniz setteki her hata, tek bir
yerde.

Bir setin son dersinin sonundaki **Sonraki adım** önerilerinden veya
setin kendi sayfasından ulaşılabilir.

---

## Ne gösterir

- **Toplamlar** - yalnızca son oynanan ders değil, tüm setteki
  hatalar ve harcanan süre.
- **Derse göre** - setteki hangi derslerin en çok hataya yol açtığı.
- **Alıştırma türüne göre** - belirli bir türün (eşleştirme, boşluk
  doldurma, serbest metin, ...) hataların yoğunlaştığı yer olup
  olmadığı.
- **Zayıf noktalar** - sürekli yanlış yaptığınız tek tek öğeler,
  her biri son yanlış cevabınızı doğru cevabın yanında göstererek -
  böylece yalnızca bir şeyin düzeltilmesi gerektiğini değil, tam
  olarak neyin düzeltileceğini görürsünüz.

---

## Nasıl çalışır

Sayfa salt okunur ve depolamadan bağımsızdır: tekrar oturumlarınızın
zaten yazdığı aynı satırları (hata sayıları, ustalık bayrakları)
okur ve tek bir toplama adımından geçirir, böylece sayılar SRS
tekrarının ve öğrenme yolunun zaten kaydettikleriyle tam olarak
eşleşir - senkron dışı kalabilecek ayrı bir muhasebe yoktur.

---

## İlgili sayfalar

- [Dersler ve tekrarlar](../user-guide/lessons.md) - altta yatan hata ve ustalık verilerinin nereden geldiği
- [Öğrenme yolu](../user-guide/learning-path.md) - bu sayfanın tamamladığı set düzeyindeki ilerleme görünümü
