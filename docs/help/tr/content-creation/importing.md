# Ders içe aktarma

Dersleri kart kart oluşturmak zorunda değilsin. **İçerik > İçe aktar** altında hazır dersleri uygulamaya alırsın: bir sohbet yapay zekasının yazdığı, başkasından gelen ya da bir kelime listesinden oluşan dersleri. Bu sayfa her yolu hemen deneyebileceğin bir örnekle gösterir.

---

## Hangi yol uygun?

| Elinde olan | Kullan | Yapay zeka anahtarı gerekir mi? |
|---|---|---|
| Bir sohbet yapay zekasından (ChatGPT, Claude, Gemini ...) bir ders | [Ders içe aktar](#ai-lesson) | Hayır |
| Bir kelime listesi, sohbet yapay zekasından gelen de olur | [Tablo içe aktar](#ai-table) | Hayır |
| Birinden aldığın bir ders ya da set | [Ders içe aktar](#received-lesson) | Hayır |
| Anki'den bir deste (`.apkg`) | [Anki destesi içe aktar](overview.md#import-anki) | Hayır |
| Bir sohbet yapay zekasıyla yapılmış bir konuşma | [Hızlı Analiz](#conversation) | Evet |
| Daha uzun bir metin, örneğin bir kitap bölümü | [Metinden bilgi dersi](overview.md#book-mode) | Evet |
| Koçundan bir davet kodu | Aynı sayfadaki **Davet kodunu kullan** | Hayır |

"Yapay zeka anahtarı", uygulamada kayıtlı bir anahtar demektir. İlk üç yolda sohbet yapay zekasını kendi web sitesinde ya da kendi uygulamasında kullanırsın; içe aktarmanın kendisi yapay zeka olmadan çalışır.

**Emin değil misin?** Kelimeler için tabloyu seç: kısadır, denetlemesi kolaydır ve alıştırmaları uygulama oluşturur. Açıklamalar ve kendi seçtiğin alıştırmaları istiyorsan tam dersi seç.

---

## Örnek 1: bir sohbet yapay zekasından bir ders {#ai-lesson}

### 1. adım: yapay zekaya sor

Bu istemi sohbete kopyala ve köşeli parantezlerdeki sözcükleri değiştir. Ardından altına aşağıdaki örnek dersi yapıştır, böylece yapay zeka biçimi görür:

```text
Adaptive Learner öğrenme uygulaması için bir ders yaz.
Konu: [KAFEDE SİPARİŞ VERMEK]
Konuştuğum dil: [TÜRKÇE]. Öğrendiğim dil: [İSPANYOLCA]. Düzey: [A1].

Aşağıdaki örnek dersin biçimini tam olarak kullan: aynı alan adları, başka alan yok.
- 8 kart, bir teori adımı ve farklı türlerden en az beş alıştırma.
- card_ids içindeki her girdi, cards altında var olan bir kartı gösterir.
- matching alıştırmasında en az üç çift, free_text alıştırmasında en az iki kabul edilen yanıt olur.
- Açıklamaları benim konuştuğum dilde yaz.
- JSON'un tamamını tek bir kod bloğunda ver.

Örnek ders:
```

Örnek ders. Adımları denemek için onu olduğu gibi de içe aktarabilirsin:

```json
{
  "id": "kafede",
  "title": "Kafede",
  "description": "İspanyolca bir içecek sipariş et ve hesabı iste.",
  "domain": "language",
  "source_language": "tr",
  "target_language": "es",
  "estimated_minutes": 8,
  "cards": [
    { "id": "cafe", "front": "el café", "back": "kahve" },
    { "id": "agua", "front": "el agua", "back": "su" },
    { "id": "cuenta", "front": "la cuenta", "back": "hesap" },
    { "id": "quisiera", "front": "quisiera", "back": "rica ediyorum" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Kibarca sipariş vermek",
      "body": "**Quisiera**, *rica ediyorum* demektir ve *quiero* (istiyorum) sözcüğünden daha kibardır.\n\n- Quisiera un café. = Bir kahve rica ediyorum.\n- La cuenta, por favor. = Hesap, lütfen."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Kelimeleri eşleştir",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Her İspanyolca kelimeyi anlamıyla eşleştir.",
        "card_ids": ["cafe", "agua", "cuenta"],
        "pairs": [
          { "left": "el café", "right": "kahve" },
          { "left": "el agua", "right": "su" },
          { "left": "la cuenta", "right": "hesap" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Boşluğu doldur",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Hesabı iste.",
        "sentence": "La ___, por favor.",
        "blanks": [{ "accept": ["cuenta"] }],
        "card_ids": ["cuenta"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Çevir",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "İspanyolcaya çevir: Bir kahve rica ediyorum.",
        "accept": ["Quisiera un café.", "Quisiera un café"],
        "card_ids": ["quisiera", "cafe"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Seç",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "Hangi kelime \"su\" demektir?",
        "options": [
          { "text": "el agua", "correct": true },
          { "text": "el café" },
          { "text": "la cuenta" }
        ],
        "card_ids": ["agua"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Cümleyi kur",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Cümleyi kur: Hesabı rica ediyorum.",
        "tiles": ["Quisiera", "la", "cuenta"],
        "card_ids": ["quisiera", "cuenta"]
      }
    }
  ]
}
```

Biçimin tam açıklamasına bağlantılar içeren daha ayrıntılı bir istem [Yapay zeka ile ders oluşturma](ai-authoring.md) altındadır.

### 2. adım: yanıtı kopyala

Yapay zekanın yanıtının tamamını kopyala. Kod bloğundan önceki ve sonraki metin sorun olmaz.

### 3. adım: içe aktar

1. **İçerik > İçe aktar** sayfasını aç ve **Ders içe aktar** düğmesine tıkla.
2. **Panodan yapıştır** düğmesine tıkla; uygulama metni hemen denetler. Tarayıcı panonun okunmasına izin vermiyorsa alana dokun, metni oraya yapıştır ve **Kontrol et** düğmesine tıkla. Bunun yerine kayıtlı bir `.json` ya da `.txt` dosyası da seçebilirsin.
3. Uygulama herhangi bir şey kaydetmeden önce metni denetler. Örnek için şunu gösterir: `Kafede · ES · 1 ders · 5 alıştırma`.
4. **İçe aktar** düğmesine tıkla. **Dersi aç** dersi başlatır. Ders artık aynı sayfada **Derslerim** altında durur. **Oyna** onu başlatır, **Düzenle** onu Ders Oluşturucu'da açar.

Dersle öğrenmeden önce onu bir kez oku. Bir yapay zeka hata yapabilir ve uygulama yalnızca biçimi denetler, içeriğin doğru olup olmadığını değil.

### Uygulama "İçe aktarılamıyor" derse

Mesaj ilk sorunu İngilizce olarak belirtir. **Yapay zekâ için mesajı kopyala** düğmesine tıkla, mesajı aynı sohbete yapıştır ve düzeltilmiş yanıtı yeniden uygulamadaki alana koy.

| Mesajda yazan | Ne yapmalı |
|---|---|
| Yanıt eksik. | Yanıt yarıda kesildi. Yapay zekadan dersin tamamını ya da daha kısa bir ders iste. |
| Bu, tamamlanmış bir derse değil, bir tabloya benziyor. | Bir tablo yapıştırdın. **Tablo içe aktarmada devam et** düğmesine tıkla. |
| Bu düz metin, tamamlanmış bir ders değil. | Düz metin yapıştırdın. **Ders oluştur bölümünde devam et** ile uygulamadaki yapay zeka bundan bir ders yapar; bunun için bir yapay zeka anahtarı gerekir. Ya da sohbet yapay zekasından JSON'u iste. |
| `invalid JSON: ...` | Metin bir yerde biçimi bozuyor, örneğin bir virgül eksik. Mesajı yapay zekaya ver. |
| `exercise references unknown card 'cuentas'` | Bir alıştırma, `cards` altında olmayan bir kartı gösteriyor. Mesajı yapay zekaya ver. |
| Başka bir alan adı ya da yol, örneğin `/steps/1/exercise/...` | O yerde bir alan eksik ya da yanlış. `/steps/1` ikinci adımdır; sayma 0'dan başlar. Mesajı yapay zekaya ver. |

Düzeltilmiş bir dersi aynı başlıkla içe aktarırsan uygulama sorar: **Üzerine yaz** ilk sürümün yerine geçer, **Kopya olarak içe aktar** ikisini de tutar. Kopya, öğrenme ilerlemesi olmadan başlar.

---

## Örnek 2: bir sohbet yapay zekasından bir kelime listesi {#ai-table}

En hızlı yol budur ve dosya gerektirmez: tablo doğrudan yapıştırılır.

### 1. adım: yapay zekaya sor

```text
Bana A1 düzeyi için kafe konusunda 12 İspanyolca kelimeyi kopyalanacak bir tablo olarak ver.
- İlk satır: Ön yüz;Arka yüz;Örnek cümle
- Her satırda bir kelime, sütunlar noktalı virgülle ayrılmış, başka tablo biçimi yok.
- Ön yüz: tanımlığıyla birlikte İspanyolca kelime. Arka yüz: Türkçe anlamı.
- Örnek cümle tam olarak ilk sütundaki kelimeyi içerir.
- Metinlerin içinde noktalı virgül yok, numaralandırma yok, boş satır yok.
```

Yanıt o zaman şöyle görünür. Denemek için bu satırları kopyalayabilirsin:

```text
Ön yüz;Arka yüz;Örnek cümle
el café;kahve;Quisiera un café.
el agua;su;El agua está fría.
la cuenta;hesap;La cuenta, por favor.
la mesa;masa;La mesa está libre.
la leche;süt;La leche es para el café.
```

### 2. adım: yapıştır

1. **İçerik > İçe aktar** sayfasını aç ve **Tablo içe aktar** düğmesine tıkla.
2. Satırları, kod bloğunun ters tırnakları olmadan **Tabloyu yapıştırın** alanına yapıştır.
3. **Sütunlarda ne var?** altında uygulama sütunları kendisi eşler, çünkü ilk satır onların adını verir. Denetle. Her eşlemeyi değiştirebilirsin.
4. Altında ne oluşacağı yazar, burada `Kartlar: 5 · Dersler: 1`.
5. Bir **Ders başlığı** gir, **Öğrenilen dil**, **Sizin diliniz** ve **Seviye** seç, ardından **İçe aktar** düğmesine tıkla.

Uygulama alıştırmaları kartlardan oluşturur. Örnek cümleler boşluk doldurma ve kelime sıralama alıştırmalarına dönüşür.

### Uymadığında

- **Metnin tamamı tek bir sütunda.** Yapay zeka tablosunu dikey çizgilerle yazmış (`| café | kahve |`). Uygulama bunu okumaz. Şunu iste: "Aynı tablo bir daha, noktalı virgülle ayrılmış."
- **"Bir ders için en az 4 kart gerekir."** Daha fazla kelime iste ya da sütunları denetle.
- **"Atlanan satırlar"** - bu satırlarda ön ya da arka yüz eksik.

Excel, LibreOffice ve Google Sheets tabloları da aynı şekilde çalışır: hücreleri seç, kopyala, yapıştır. Görsellerin, yinelenen kelimelerin ve uzun listelerin nasıl ele alındığı [Bir tablo içe aktarma](overview.md#import-table) altında anlatılır.

---

## Örnek 3: birinden aldığın bir ders {#received-lesson}

Başka bir öğrenen bir dersi **Dışa aktar**, **Set olarak dışa aktar** ya da **Gönder** ile iletir (bkz. [Derslerim](../user-guide/my-lessons.md)). Sana bir `.json`, `.zip` ya da `.txt` dosyası gelir.

1. Dosyayı kaydet. Bir `.zip` dosyasını açma.
2. **İçerik > İçe aktar** sayfasını aç, **Ders içe aktar** düğmesine tıkla ve dosyayı seç. Dersi metin olarak aldıysan yapıştır.
3. Önizlemeyi denetle ve **İçe aktar** düğmesine tıkla.

Bir setin tek tek dersleri biçime uymuyorsa uygulama kaç tanesini atladığını söyler ve diğerlerini içe aktarır.

---

## Bir sohbet yapay zekasıyla konuşma {#conversation}

Bir sohbette zaten bir şey öğrendiysen, uygulama konuşmadan bir ders oluşturabilir. Bunun için bir yapay zeka anahtarı gerekir.

1. **İçerik > İçe aktar** sayfasını aç. Konuşmayı **Hızlı Analiz** altına yapıştır ve **Analiz et** düğmesine tıkla ya da dışa aktarılmış bir sohbeti **Dosya yükle** altında yükle ve açılan sayfada analiz et.
2. Analiz, konuşmayı yapay zeka sağlayıcına gönderir. Sonuca bak ve **Çevrimdışı ders olarak kaydet** düğmesine tıkla.

Daha fazlası [Derslerim](../user-guide/my-lessons.md) altında.

---

## İlgili sayfalar

- [Yapay zeka ile ders oluşturma](ai-authoring.md) - ayrıntılı istem ve sonucu nasıl denetleyeceğin
- [Ders oluşturma - Genel bakış](overview.md) - Ders Oluşturucu ve tablo içe aktarma ayrıntılı olarak
- [Derslerim](../user-guide/my-lessons.md) - oynat, düzenle, birleştir ve dışa aktar
