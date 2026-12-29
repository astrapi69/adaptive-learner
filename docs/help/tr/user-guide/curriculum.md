<!-- Translation: AI-generated, pending native review -->

# Müfredat

Müfredat sayfası, yapılandırılmış öğrenme materyalinizdir -
oturumlarınızın gerçekleştiği "kitap". Serbest akışlı yapay zeka
oturumlarının üzerine eklenen isteğe bağlı ama güçlü bir katmandır.

## Müfredat nedir

Müfredat, bir öğrenciye ait **konu** ağacı ve düz bir **ders**
listesinden oluşur. Yan yana birden fazla müfredatınız olabilir
("İspanyolca dilbilgisi", "Java geliştiricileri için Spring Boot",
"Solo gitar temelleri").

- **Konular** bir ağaç oluşturur - bölümler ve alt bölümler. Her
  konunun bir başlığı, isteğe bağlı açıklaması ve üst referansı
  vardır. "Alt konu ekle" düğmesi bir alt öğe oluşturur.
- **Dersler** müfredatın altında düz biçimde yer alır. Her birinin
  bir başlığı ve zengin metin içerik gövdesi vardır. Yazılı
  materyal için kullanın: notlar, özetler, alıştırma sayfaları.

## Müfredat oluşturma

Bir başlık yazın ve **Müfredat oluştur** düğmesine basın. Açıklamayı
sonradan **Açıklama ekle** ile ekleyebilirsiniz. Birden fazla
müfredatınız varsa **Aktif müfredat** altında birini seçin.

## Konu ağacı

İlk kart konu ağacını gösterir. Alt konularını açmak ya da kapatmak
için bir konunun yanındaki üçgene tıklayın.

- **Kök konu ekle** en üst düzeye bir konu ekler.
- Bir konudaki **+** ona bir alt konu ekler.
- Kalem bir konuyu yeniden adlandırır.
- **Sil** (konudaki ✕) yalnızca bu konuyu kaldırır. Alt konuları kalır
  ve en üst düzey konular olur.

Ağaç yalnızca meta veridir; konuların kendi içerikleri yoktur.
İçerik derslerde yaşar.

## Dersler

Ağacın altında ders listesi bulunur. Her ders başlığını ve içeriğini
gösterir; kalem düzenleyiciyi açar.

Ders düzenleyici **TipTap zengin metin** kullanır:
kalın / italik / altı çizili / üzeri çizili, başlıklar
(H1-H3), madde işaretli + sıralı + görev listeleri, alıntı,
satır içi kod, 11 dilde `lowlight` sözdizimi vurgulamalı çitli
kod blokları (bash / css / html / java / javascript / json /
markdown / python / sql / typescript / yaml), bağlantılar, metin
hizalama, vurgulama, geri al / yinele, karakter sayısı. Araç çubuğu
yatay kaydırma + 40 piksel dokunma hedefleriyle mobil uyumludur.

Müfredat açıklamaları, oturum notları ve ders içeriği aynı
düzenleyiciyi kullanır. Markdown / PDF dışa aktarımları TipTap
belge ağacında yürüyen ve GFM Markdown yayan `renderStoredContent`
üzerinden geçer; eski düz metin içerik değişmeden
geçer.

## Müfredatların oturumlara bağlantısı

İçe aktarılan bir sohbetin analizinden sonra **Müfredat oluştur**, her
öneri için bir konu içeren bir müfredat oluşturur. Dersleri kendiniz
eklersiniz.

Oturum yapay zekası, bireysel ders içeriğini henüz otomatik olarak
sistem istemine çekmez - bu, müfredat-yapay zeka entegrasyon şekli
yerleşene kadar kasıtlı olarak beklemeye alınmıştır.

## Depolama modu başına davranış

Hem ApiStorage hem DexieStorage müfredat CRUD'unu uygular. Yerel
modda veriler IndexedDB'de yaşar ve site verilerini temizlemediğiniz
sürece tarayıcı yeniden yüklemelerinde hayatta kalır. Sunucu modunda
veriler FastAPI arka ucunun SQLite veritabanında yaşar.

[Depolama modları nasıl çalışır](settings.md#depolama-modu)
