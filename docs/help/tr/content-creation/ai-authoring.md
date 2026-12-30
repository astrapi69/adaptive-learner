# Yapay zeka ile ders oluşturma

Bir sohbet yapay zekası senin için ders yazabilir, ama yalnızca ders biçimini biliyorsa. Çoğu sohbet yapay zekası yalnızca herkese açık web adreslerini okuyabilir, bu depodaki bir dosya yolu işine yaramaz. Bu sayfa vermen gereken herkese açık adresleri, kopyalayabileceğin bir istemi ve sonucu kullanmadan önce nasıl denetleyeceğini listeler.

---

## Yapay zekaya hangi herkese açık bağlantılar verilir

Bu adresleri sohbete yapıştır:

- **Biçim kılavuzu** (ders dosyasının alan alan özeti): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (makine tarafından okunabilir tanım, alan adları ve türler için son söz): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Örnek ders** (biçimini kopyalamak için küçük, geçerli bir ders): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Yapay zeka bağlantıları açamıyorsa, üç dosyanın içeriğini bunun yerine sohbete yapıştır.

## Üretim istemi

İstemi kopyala, köşeli parantezlerdeki sözcükleri değiştir ve gönder:

```text
Adaptive Learner öğrenme uygulaması için bir ders yazıyorsun.
Önce şu üç herkese açık dosyayı oku ve tam olarak onlara uy:
1. Biçim kılavuzu: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Örnek ders: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Görev: [KONU] hakkında, [AÇIKLAMA DİLİ] konuşan öğrenenler için bir ders yaz. Düzey: [DÜZEY]. Alan: [language ya da konu alanı]. Bir dil dersinde öğrenilen dil [HEDEF DİL] olsun.

Kurallar:
- Yalnızca tek bir JSON dosyasıyla yanıt ver, tek bir kod bloğunda, çevresinde metin olmadan.
- Dosya JSON Schema'ya göre geçerli olmalı. Şemanın tanımlamadığı hiçbir anahtar kullanma.
- Üst düzey zorunlu alanlar `id`, `title` ve `steps`. `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` ve `cards` alanlarını biçim kılavuzunun anlattığı gibi ekle.
- Tüm id'ler kısa kebab-case slug'lardır ve kendi türü içinde benzersizdir. Dersin `id` değeri, `.json` olmadan dosya adıyla aynıdır.
- Markdown `body` içeren en az bir kuram adımı ve en az iki farklı türden en az beş alıştırma.
- Her `card_ids` girdisi `cards` içinde var olan bir kartı gösterir.
- `free_text` en az iki kabul edilen yanıt, `matching` en az üç çift, `multiple_choice` tam olarak biri doğru olan en az iki seçenek içerir.
- `stable_id` alanları ve `$schema` anahtarı ekleme.
- Gerçek karakterler yaz (ä, é, ñ, ß), asla ASCII karşılıkları değil.
- Bir dil dersinde öğrenilen dil ile açıklama dili farklı olmalı.
- Yalnızca emin olduğun bilgileri yaz. Emin değilsen öğeyi çıkar.
```

## Sonucu kullanmadan önce denetle

- Dersi kendin oku. Bir yapay zeka bilgi uydurabilir ya da birden çok doğru yanıttan yalnızca birini kabul edebilir; içerikten sen sorumlusun.
- Uygulama, dersi içe aktardığında biçimi denetler (aşağıya bkz.). Dersleri bir set olarak yayımlamadan önce ayrıca [içerik şablonunu](https://github.com/astrapi69/adaptive-learner-content-template) kopyala, dosyayı bir sete koy ve `make validate` (yapı ve şema) ile `make lint` (motorun kuralları ve kalite alt sınırları) çalıştır. İkisi de şablonun [başlangıç kılavuzunda](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md) anlatılır. <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- İsteğe bağlı olarak ikinci bir yapay zekanın dersi şablonun [inceleme istemiyle](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) denetlemesini sağla; yalnızca yapıyı değil, içeriği ve ifadeyi de denetler.

## Dersi uygulamada kullan

1. Yapay zekanın yanıtının tamamını kopyala. Kod bloğundan önceki ve sonraki metin sorun olmaz.
2. Uygulamada **İçe aktar** (`/import`) sayfasını aç, **Ders içe aktar** düğmesine, ardından **Panodan yapıştır** düğmesine tıkla. Tarayıcı buna izin vermezse alana dokun, metni oraya yapıştır ve **Kontrol et** düğmesine tıkla. Bunun yerine kayıtlı bir `.json` veya `.txt` dosyası da seçebilirsin.
3. Uygulama, herhangi bir şey kaydetmeden önce metni ders biçimine göre denetler. Metin uyuyorsa bir önizleme başlığı, dili ve alıştırma sayısını gösterir; **İçe aktar** düğmesine tıkla. Ardından **Dersi aç** dersi başlatır. Ders aynı sayfada **Derslerim** altında da durur; oynatmaya ve ders oluşturma sihirbazında düzenlemeye hazırdır.

Metin biçime uymuyorsa uygulama **İçe aktarılamıyor** gösterir ve bulduğu ilk sorunun teknik bir açıklamasını verir, örneğin eksik bir alan ya da derste olmayan bir kartı gösteren bir alıştırma. Yanıtın sonu eksikse yanıtın tamamlanmamış olduğunu söyler. **Yapay zekâ için mesajı kopyala** düğmesine tıkla, mesajı sohbete yapıştır ve düzeltilmiş yanıtı aynı alana koy. Bu başlıkta bir dersi daha önce içe aktardıysan uygulama **Üzerine yaz** mı yoksa **Kopya olarak içe aktar** mı istediğini sorar.

Yanıt birden çok ders içeriyorsa uygulama onları tek bir set olarak birlikte içe aktarır. **Derslerim** altında birden çok dersini tek bir sette birleştirebilirsin, bkz. [Derslerim](../user-guide/my-lessons.md). Dersleri başkalarına indirilecek bir set olarak sunmak için kendi içerik reposuna koy, bkz. [Birden Çok İçerik Repository'si](../features/content-repos.md).

## İlgili sayfalar

- [Ders içe aktarma](importing.md) - yapay zekadan uygulamaya giden yol, adım adım ve eksiksiz bir örnekle
- [Derslerim](../user-guide/my-lessons.md) - kendi derslerini içe aktar, oynat, düzenle ve birleştir
- [Ders oluşturma - genel bakış](overview.md)
- [Ders içeriği oluşturma (Geliştirici)](../developer/authoring-content.md) - şema ayrıntıları, asset'ler, kod/formül kartları
- [Birden Çok İçerik Repository'si](../features/content-repos.md) - kendi repoyu bağla
